const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
const sql = require('mssql');
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const isDev = process.env.NODE_ENV === 'development';

let sqlPool = null;

// Real-time WebSocket server variables
let expressApp = null;
let httpServer = null;
let wss = null;
const wsClients = new Set();
let isMonitoring = false;
let monitoringInterval = null;
let previousDataHash = '';

// Real-time server configuration
let realtimeConfig = {
  server: '127.0.0.1',
  port: 14330,
  database: '3Dwarehouse',
  user: 'newUser',
  password: '123456789',
  tableName: '3DWarehouse',
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true,
    requestTimeout: 60000, // Increased from 30s to 60s for large datasets
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 60000, // Increased idle timeout
    acquireTimeoutMillis: 60000 // Add acquire timeout
  }
};

function createWindow() {
  // Preload script path - always in the same directory as main.cjs
  const preloadPath = path.join(__dirname, 'preload.js');
  
  console.log('Preload script path:', preloadPath);
  
  // Check if preload script exists
  const fs = require('fs');
  console.log('Preload script exists:', fs.existsSync(preloadPath));
  
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false, // Allow loading local files in development
      devTools: isDev, // Only enable dev tools in development
      preload: preloadPath
    },
    icon: path.join(__dirname, 'public/vite.svg'), // App icon
    show: false // Don't show until ready
  });

  // Show window when ready to prevent visual flash
  win.once('ready-to-show', () => {
    win.show();
    
    // Ensure dev tools are closed in production
    if (!isDev && win.webContents.isDevToolsOpened()) {
      win.webContents.closeDevTools();
    }
  });

  // Load the app
  if (isDev) {
    // In development, load from Vite dev server
    win.loadURL('http://localhost:5175');
    win.webContents.openDevTools();
  } else {
    // In production, load from built files
    const indexPath = path.join(__dirname, 'dist/index.html');
    console.log('Loading index.html from:', indexPath);
    
    // Check if file exists
    const fs = require('fs');
    if (fs.existsSync(indexPath)) {
      win.loadFile(indexPath);
    } else {
      console.error('Index file not found:', indexPath);
    }
  }


  // Remove menu bar
  win.setMenuBarVisibility(false);

  // Prevent dev tools from opening in production
  if (!isDev) {
    win.webContents.on('devtools-opened', () => {
      win.webContents.closeDevTools();
    });
  }

  return win;
}


ipcMain.handle('sql-connect', async (event, config) => {
  console.log('SQL connect handler called with config:', config);
  try {
    if (sqlPool) {
      await sqlPool.close();
    }
    
    sqlPool = new sql.ConnectionPool({
      user: config.username,
      password: config.password,
      server: config.serverAddress.split(',')[0],
      port: parseInt(config.serverAddress.split(',')[1] || '1433'),
      database: config.databaseName,
      options: {
        encrypt: false, // Use true for Azure
        trustServerCertificate: true
      }
    });
    
    await sqlPool.connect();
    console.log('SQL connection successful');
    return { success: true };
  } catch (error) {
    console.error('SQL connection error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('sql-query', async (event, queryString) => {
  try {
    if (!sqlPool) {
      throw new Error('Not connected to SQL Server');
    }
    
    const request = sqlPool.request();
    const result = await request.query(queryString);
    return { success: true, data: result.recordset };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('sql-disconnect', async () => {
  try {
    if (sqlPool) {
      await sqlPool.close();
      sqlPool = null;
    }
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('sql-get-tables', async () => {
  try {
    if (!sqlPool) {
      throw new Error('Not connected to SQL Server');
    }
    
    const request = sqlPool.request();
    const result = await request.query(`
      SELECT TABLE_NAME, TABLE_SCHEMA
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_TYPE = 'BASE TABLE'
      ORDER BY TABLE_NAME
    `);
    
    return { success: true, data: result.recordset };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('sql-get-columns', async (event, tableName) => {
  try {
    if (!sqlPool) {
      throw new Error('Not connected to SQL Server');
    }
    
    const request = sqlPool.request();
    const result = await request.query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = '${tableName}'
      ORDER BY ORDINAL_POSITION
    `);
    
    return { success: true, data: result.recordset };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// WebSocket Server IPC Handlers
ipcMain.handle('websocket-create-server', async (event, config) => {
  try {
    console.log('Creating dynamic WebSocket server with config:', config);
    
    // Stop existing server if running
    await stopDynamicServer();
    
    // Update realtime config with provided settings
    realtimeConfig = {
      server: config.serverAddress?.split(':')[0] || config.server || '127.0.0.1',
      port: parseInt(config.serverAddress?.split(':')[1]) || config.port || 14330,
      database: config.databaseName || config.database || '3Dwarehouse',
      user: config.username || config.user || 'newUser', 
      password: config.password || '123456789',
      tableName: config.tableName || '3DWarehouse',
      options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true,
        requestTimeout: 30000,
      },
      pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
      }
    };
    
    // Start the dynamic server
    const result = await startDynamicServer();
    return result;
    
  } catch (error) {
    console.error('Error creating WebSocket server:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('websocket-stop-server', async () => {
  try {
    console.log('Stopping dynamic WebSocket server');
    await stopDynamicServer();
    return { success: true, message: 'Server stopped successfully' };
  } catch (error) {
    console.error('Error stopping WebSocket server:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('websocket-get-status', async () => {
  try {
    return {
      success: true,
      status: {
        running: httpServer && httpServer.listening,
        port: httpServer && httpServer.listening ? httpServer.address()?.port : null,
        clients: wsClients.size,
        monitoring: isMonitoring,
        database: sqlPool && sqlPool.connected ? 'connected' : 'disconnected'
      }
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Dynamic server management functions
async function startDynamicServer() {
  try {
    // Initialize database connection with new config
    await initializeRealtimeDatabase();
    
    // Create Express app
    expressApp = express();
    expressApp.use(cors());
    expressApp.use(express.json());
    
    // Create HTTP server
    httpServer = http.createServer(expressApp);
    
    // Create WebSocket server
    wss = new WebSocket.Server({ server: httpServer });
    
    // WebSocket connection handling (same as existing logic)
    wss.on('connection', (ws) => {
      console.log('New dynamic WebSocket client connected');
      wsClients.add(ws);
      
      // Send initial data to new client - make this non-blocking
      getCurrentWarehouseData().then(data => {
        console.log(`Sending initial data: ${data.length} records to client`);
        ws.send(JSON.stringify({
          type: 'initial-data',
          data: data,
          timestamp: new Date().toISOString()
        }));
        
        // Start monitoring if this is the first client
        if (wsClients.size === 1) {
          startRealtimeMonitoring();
        }
      }).catch(error => {
        console.error('Error loading initial data:', error);
        ws.send(JSON.stringify({
          type: 'error',
          message: `Failed to load initial data: ${error.message}`
        }));
        
        // Still start monitoring even if initial load fails
        if (wsClients.size === 1) {
          startRealtimeMonitoring();
        }
      });
      
      ws.on('close', () => {
        console.log('Dynamic WebSocket client disconnected');
        wsClients.delete(ws);
        
        // Stop monitoring if no clients connected
        if (wsClients.size === 0) {
          stopRealtimeMonitoring();
        }
      });
      
      ws.on('error', (error) => {
        console.error('Dynamic WebSocket error:', error);
        wsClients.delete(ws);
      });
    });
    
    // REST API endpoints
    expressApp.get('/api/health', (req, res) => {
      res.json({
        status: 'ok',
        clients: wsClients.size,
        monitoring: isMonitoring,
        database: sqlPool && sqlPool.connected ? 'connected' : 'disconnected',
        config: realtimeConfig
      });
    });
    
    // Find available port starting from 3002
    const port = await findAvailablePort(3002);
    
    return new Promise((resolve, reject) => {
      httpServer.listen(port, 'localhost', (error) => {
        if (error) {
          reject(error);
        } else {
          console.log(`Dynamic WebSocket server running on port ${port}`);
          console.log(`WebSocket endpoint: ws://localhost:${port}`);
          console.log(`REST API endpoint: http://localhost:${port}/api`);
          resolve({ 
            success: true, 
            port: port, 
            serverUrl: `ws://localhost:${port}`,
            message: 'Server started successfully' 
          });
        }
      });
    });
    
  } catch (error) {
    console.error('Failed to start dynamic server:', error);
    throw error;
  }
}

async function stopDynamicServer() {
  try {
    // Stop monitoring
    stopRealtimeMonitoring();
    
    // Close WebSocket connections
    if (wss) {
      wss.clients.forEach(client => {
        client.close();
      });
      wss.close();
      wss = null;
    }
    
    // Close HTTP server
    if (httpServer) {
      return new Promise((resolve) => {
        httpServer.close(() => {
          console.log('Dynamic server stopped');
          httpServer = null;
          resolve();
        });
      });
    }
    
    // Close SQL connection
    if (sqlPool) {
      await sqlPool.close();
      sqlPool = null;
    }
    
    // Clear clients
    wsClients.clear();
    
  } catch (error) {
    console.error('Error stopping dynamic server:', error);
    throw error;
  }
}

// Helper function to find available port
async function findAvailablePort(startPort) {
  const net = require('net');
  
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    
    server.listen(startPort, (error) => {
      if (error) {
        // Port is in use, try next one
        if (startPort < 65535) {
          server.close();
          findAvailablePort(startPort + 1).then(resolve).catch(reject);
        } else {
          reject(new Error('No available ports found'));
        }
      } else {
        // Port is available
        const port = server.address().port;
        server.close(() => {
          resolve(port);
        });
      }
    });
  });
}

// Real-time WebSocket server functions
async function initializeRealtimeDatabase() {
  try {
    if (sqlPool) {
      await sqlPool.close();
    }
    
    // Ensure proper SQL Server configuration format
    const connectionConfig = {
      server: realtimeConfig.server,
      port: realtimeConfig.port,
      database: realtimeConfig.database,
      user: realtimeConfig.user,
      password: realtimeConfig.password,
      options: realtimeConfig.options,
      pool: realtimeConfig.pool
    };
    
    console.log('Connecting to real-time SQL Server with config:', {
      server: connectionConfig.server,
      port: connectionConfig.port,
      database: connectionConfig.database,
      user: connectionConfig.user
    });
    
    sqlPool = await sql.connect(connectionConfig);
    console.log('Real-time server connected to SQL Server');
    
    // Get record count first to warn about large datasets
    try {
      const countResult = await sqlPool.request().query(`
        SELECT COUNT(*) as recordCount FROM [${realtimeConfig.tableName}]
      `);
      const recordCount = countResult.recordset[0].recordCount;
      console.log(`Database contains ${recordCount} records`);
      
      if (recordCount > 10000) {
        console.warn(`WARNING: Large dataset detected (${recordCount} records). Initial load may take time.`);
      }
    } catch (countError) {
      console.warn('Could not get record count:', countError.message);
    }
    
    // Test query to verify table exists
    const testResult = await sqlPool.request().query(`
      SELECT TOP 1 * FROM [${realtimeConfig.tableName}]
    `);
    
    console.log('Real-time database table verified, sample record:', testResult.recordset[0]);
    return true;
  } catch (error) {
    console.error('Real-time database connection error:', error);
    return false;
  }
}

async function getCurrentWarehouseData() {
  try {
    // Check if connection is alive, reconnect if needed
    if (!sqlPool || !sqlPool.connected) {
      console.log('Real-time SQL connection not available, attempting to reconnect...');
      const reconnected = await initializeRealtimeDatabase();
      if (!reconnected) {
        throw new Error('Real-time database connection failed');
      }
    }
    
    // Create request with extended timeout for large datasets
    const request = sqlPool.request();
    request.timeout = 60000; // 60 seconds timeout for large datasets
    
    console.log('Fetching warehouse data - this may take a moment for large datasets...');
    const startTime = Date.now();
    
    const result = await request.query(`
      SELECT 
         * 
      FROM [${realtimeConfig.tableName}]
      ORDER BY BinNo
    `);
    
    const endTime = Date.now();
    console.log(`Data fetch completed: ${result.recordset.length} records in ${endTime - startTime}ms`);
    
    return result.recordset;
  } catch (error) {
    console.error('Error fetching real-time warehouse data:', error);
    
    // Handle timeout errors specifically
    if (error.code === 'ETIMEOUT' || error.message.includes('timeout')) {
      console.error('Query timed out - dataset may be too large. Consider implementing pagination.');
      throw new Error('Database query timed out - dataset too large');
    }
    
    // Try to reconnect on connection errors
    if (error.code === 'ECONNCLOSED' || error.code === 'ESOCKET') {
      console.log('Attempting to reconnect to real-time database...');
      try {
        const reconnected = await initializeRealtimeDatabase();
        if (reconnected) {
          // Retry the query once after reconnection with timeout
          const request = sqlPool.request();
          request.timeout = 60000;
          
          const result = await request.query(`
            SELECT 
               * 
            FROM [${realtimeConfig.tableName}]
            ORDER BY BinNo
          `);
          return result.recordset;
        }
      } catch (retryError) {
        console.error('Retry connection failed:', retryError);
      }
    }
    
    throw error;
  }
}

function createDataHash(data) {
  const dataString = JSON.stringify(data.map(box => ({
    BinNo: box.BinNo,
    OrchardCode: box.OrchardCode,
    Orchard: box.Orchard,
    StorageTypeCode: box.StorageTypeCode,
    WeekofHarvest: box.WeekofHarvest,
    HarvestDate: box.HarvestDate,
    BinDeliveryNo: box.BinDeliveryNo,
    BlockCode: box.BlockCode,
    SubdivCode: box.SubdivCode,
    MaturityCode: box.MaturityCode,
    x: box.x,
    y: box.y,
    level: box.level
  })).sort((a, b) => `${a.x}-${a.y}-${a.level}`.localeCompare(`${b.x}-${b.y}-${b.level}`)));
  
  // Simple hash function
  let hash = 0;
  for (let i = 0; i < dataString.length; i++) {
    const char = dataString.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash.toString();
}

async function monitorDatabaseAndBroadcast() {
  if (!isMonitoring) return;
  
  try {
    const currentData = await getCurrentWarehouseData();
    const currentHash = createDataHash(currentData);
    
    // Only send data if it has changed
    if (currentHash !== previousDataHash) {
      console.log('Real-time data change detected - broadcasting to', wsClients.size, 'clients');
      
      const message = JSON.stringify({
        type: 'warehouse-data',
        data: currentData,
        timestamp: new Date().toISOString(),
        count: currentData.length
      });
      
      wsClients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          try {
            client.send(message);
          } catch (sendError) {
            console.error('Error sending data to client:', sendError);
            wsClients.delete(client);
          }
        }
      });
      
      previousDataHash = currentHash;
    } else {
      console.log(`Real-time monitoring check at ${new Date().toLocaleTimeString()}: no changes (${currentData.length} boxes)`);
    }
    
  } catch (error) {
    console.error('Error in real-time monitoring:', error);
    
    // For timeout or large dataset errors, increase monitoring interval
    if (error.message.includes('timeout') || error.message.includes('too large')) {
      console.log('Detected timeout/large dataset - temporarily increasing monitoring interval');
      // The interval will be reset on next successful query
    }
  }
}

function startRealtimeMonitoring(intervalMs = 2000) {
  if (isMonitoring) return;
  
  console.log(`Starting real-time database monitoring with ${intervalMs}ms interval`);
  isMonitoring = true;
  
  // Start periodic monitoring
  monitoringInterval = setInterval(monitorDatabaseAndBroadcast, intervalMs);
  
  // Send initial data immediately
  monitorDatabaseAndBroadcast();
}

function stopRealtimeMonitoring() {
  console.log('Stopping real-time database monitoring');
  isMonitoring = false;
  
  if (monitoringInterval) {
    clearInterval(monitoringInterval);
    monitoringInterval = null;
  }
}

async function startRealtimeServer() {
  try {
    // Initialize database connection
    await initializeRealtimeDatabase();
    
    // Create Express app
    expressApp = express();
    expressApp.use(cors());
    expressApp.use(express.json());
    
    // Create HTTP server
    httpServer = http.createServer(expressApp);
    
    // Create WebSocket server
    wss = new WebSocket.Server({ server: httpServer });
    
    // WebSocket connection handling
    wss.on('connection', (ws) => {
      console.log('New real-time WebSocket client connected');
      wsClients.add(ws);
      
      // Send initial data to new client
      getCurrentWarehouseData().then(data => {
        ws.send(JSON.stringify({
          type: 'initial-data',
          data: data,
          timestamp: new Date().toISOString()
        }));
        
        // Start monitoring if this is the first client
        if (wsClients.size === 1) {
          startRealtimeMonitoring();
        }
      }).catch(error => {
        ws.send(JSON.stringify({
          type: 'error',
          message: error.message
        }));
      });
      
      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message);
          
          if (data.type === 'config-update') {
            // Parse and update SQL configuration properly
            console.log('Received config update:', data.config);
            
            // Handle different server address formats
            if (data.config.serverAddress) {
              const serverAddress = data.config.serverAddress;
              if (serverAddress.includes(',')) {
                // Handle "127.0.0.1,14330" format
                const [server, port] = serverAddress.split(',');
                realtimeConfig.server = server.trim();
                realtimeConfig.port = parseInt(port.trim());
              } else {
                // Handle plain server address
                realtimeConfig.server = serverAddress;
              }
            }
            
            // Update other configuration fields
            if (data.config.databaseName) realtimeConfig.database = data.config.databaseName;
            if (data.config.username) realtimeConfig.user = data.config.username;
            if (data.config.password) realtimeConfig.password = data.config.password;
            if (data.config.tableName) realtimeConfig.tableName = data.config.tableName;
            
            console.log('Updated real-time config:', {
              server: realtimeConfig.server,
              port: realtimeConfig.port,
              database: realtimeConfig.database,
              tableName: realtimeConfig.tableName,
              user: realtimeConfig.user
            });
            
            // Reinitialize database connection
            initializeRealtimeDatabase().then(success => {
              if (success) {
                ws.send(JSON.stringify({
                  type: 'config-updated',
                  success: true
                }));
              } else {
                ws.send(JSON.stringify({
                  type: 'config-updated',
                  success: false,
                  message: 'Failed to connect with new configuration'
                }));
              }
            });
          }
        } catch (error) {
          console.error('Error processing real-time Socket message:', error);
        }
      });
      
      ws.on('close', () => {
        console.log('Real-time Socket client disconnected');
        wsClients.delete(ws);
        
        // Stop monitoring if no clients connected
        if (wsClients.size === 0) {
          stopRealtimeMonitoring();
        }
      });
      
      ws.on('error', (error) => {
        console.error('Real-time Socket error:', error);
        wsClients.delete(ws);
      });
    });
    
    // REST API endpoints
    expressApp.get('/api/health', (req, res) => {
      res.json({
        status: 'ok',
        clients: wsClients.size,
        monitoring: isMonitoring,
        database: sqlPool ? 'connected' : 'disconnected'
      });
    });
    
    // Start server on available port
    const PORT = 3002;
    httpServer.listen(PORT, 'localhost', () => {
      console.log(`Real-time Socket server running on port ${PORT}`);
      console.log(`Socket endpoint: ws://localhost:${PORT}`);
      console.log(`REST API endpoint: http://localhost:${PORT}/api`);
    });
    
  } catch (error) {
    console.error('Failed to start real-time server:', error);
  }
}

app.whenReady().then(() => {
  createWindow();
  
  // Note: Server will be started dynamically when user clicks connect
  // startRealtimeServer();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  // Clean up SQL connection
  if (sqlPool) {
    sqlPool.close().catch(console.error);
  }
  
  // Clean up real-time server
  stopRealtimeMonitoring();
  if (httpServer) {
    httpServer.close();
  }
  if (wss) {
    wss.close();
  }
  
  if (process.platform !== 'darwin') app.quit();
});
