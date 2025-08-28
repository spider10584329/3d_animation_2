// Real-time Warehouse WebSocket Service
class WarehouseWebSocketService {
  constructor() {
    this.ws = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectInterval = 5000;
    this.listeners = new Map();
    this.serverUrl = 'ws://localhost:3002';  // Updated to match server port
    this.isConnected = false;
    this.connectionPromise = null;
    this.hasEmittedError = false; // Track if we've already emitted an error for this connection attempt
  }

  // Add event listener
  addEventListener(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
  }

  // Remove event listener
  removeEventListener(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }

  // Emit event to listeners
  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in WebSocket listener:', error);
        }
      });
    }
  }

  // Connect to WebSocket server
  connect() {
    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    this.connectionPromise = new Promise((resolve, reject) => {
      try {
        console.log('Connecting to real-time warehouse server...');
        this.hasEmittedError = false; // Reset error flag for new connection attempt
        this.ws = new WebSocket(this.serverUrl);

        this.ws.onopen = () => {
          console.log('Connected to real-time warehouse server');
          this.isConnected = true;
          this.reconnectAttempts = 0;
          this.hasEmittedError = false; // Reset error flag on successful connection
          this.emit('connected');
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };

        this.ws.onclose = (event) => {
          console.log('WebSocket connection closed:', event.code, event.reason);
          this.isConnected = false;
          this.connectionPromise = null;
          this.emit('disconnected');
          
          // Attempt to reconnect
          if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.scheduleReconnect();
          } else {
            console.error('Max reconnection attempts reached');
            // Only emit error if we haven't already emitted one for this connection attempt
            if (!this.hasEmittedError) {
              this.emit('error', { message: 'Failed to reconnect to server after multiple attempts' });
              this.hasEmittedError = true;
            }
          }
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          // Only emit error if we haven't already emitted one for this connection attempt
          if (!this.hasEmittedError) {
            this.emit('error', { message: 'Socket connection error' });
            this.hasEmittedError = true;
          }
          reject(error);
        };

      } catch (error) {
        console.error('Error creating Socket connection:', error);
        this.connectionPromise = null;
        reject(error);
      }
    });

    return this.connectionPromise;
  }

  // Handle incoming messages
  handleMessage(message) {
    console.log('Received message:', message.type);

    switch (message.type) {
      case 'initial-data':
        console.log(`Received initial data: ${message.data.length} boxes`);
        this.emit('initialData', message.data);
        break;

      case 'warehouse-data':
        console.log(`Received warehouse data: ${message.data.length} boxes at ${message.timestamp}`);
        this.emit('warehouseData', {
          data: message.data,
          timestamp: message.timestamp,
          count: message.count
        });
        break;

      case 'warehouse-update':
        console.log('Received warehouse update:', {
          added: message.data.added.length,
          updated: message.data.updated.length,
          removed: message.data.removed.length
        });
        this.emit('warehouseUpdate', message.data);
        break;

      case 'config-updated':
        this.emit('configUpdated', message);
        break;

      case 'error':
        console.error('Server error:', message.message);
        this.emit('error', message);
        break;

      default:
        console.warn('Unknown message type:', message.type);
    }
  }

  // Schedule reconnection
  scheduleReconnect() {
    this.reconnectAttempts++;
    const delay = this.reconnectInterval * this.reconnectAttempts;
    
    console.log(`Scheduling reconnection attempt ${this.reconnectAttempts} in ${delay}ms`);
    
    setTimeout(() => {
      if (!this.isConnected) {
        this.connect().catch(error => {
          console.error('Reconnection failed:', error);
        });
      }
    }, delay);
  }

  // Send configuration update
  updateConfig(config) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'config-update',
        config
      }));
    } else {
      console.warn('WebSocket not connected, cannot send config update');
    }
  }

  // Disconnect
  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
    this.connectionPromise = null;
    this.reconnectAttempts = 0;
    this.hasEmittedError = false; // Reset error flag when disconnecting
  }

  // Get connection status
  getStatus() {
    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      serverUrl: this.serverUrl
    };
  }
}

// Create singleton instance
const warehouseWebSocket = new WarehouseWebSocketService();

export default warehouseWebSocket;
