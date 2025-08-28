// Real-time Warehouse Data Server
const express = require('express');
const WebSocket = require('ws');
const http = require('http');
const sql = require('mssql');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(cors());
app.use(express.json());

// Store connected clients
const clients = new Set();

// SQL Server configuration
let sqlConfig = {
  server: '127.0.0.1',
  port: 14330,
  database: '3Dwarehouse',
  user: 'newUser',
  password: '123456789',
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

let sqlPool = null;
let isMonitoring = false;
let monitoringInterval = null;

// Initialize SQL connection
async function initializeDatabase() {
  try {
    // Check if we already have a connected pool
    if (sqlPool && sqlPool.connected) {
      console.log('Database already connected, reusing existing connection');
      return true;
    }
    
    if (sqlPool) {
      await sqlPool.close();
    }
    
    sqlPool = await sql.connect(sqlConfig);
    console.log('Connected to SQL Server');
    
    // Test query to verify table exists
    const testResult = await sqlPool.request().query(`
      SELECT TOP 1 * FROM [3DWarehouse]
    `);
    
    console.log('Database table verified, sample record:', testResult.recordset[0]);
    return true;
  } catch (error) {
    console.error('Database connection error:', error);
    return false;
  }
}

// Get current warehouse data
async function getCurrentWarehouseData() {
  try {
    if (!sqlPool) {
      console.log('No SQL pool available, initializing database connection...');
      await initializeDatabase();
    }
    
    // Double-check we have a connection
    if (!sqlPool || !sqlPool.connected) {
      throw new Error('Database not connected');
    }
    
    const result = await sqlPool.request().query(`
      SELECT
       *
      FROM [3DWarehouse]
      ORDER BY BinNo
    `);
    
    return result.recordset;
  } catch (error) {
    console.error('Error fetching warehouse data:', error);
    
    // Try to reconnect if connection is closed
    if (error.code === 'ECONNCLOSED' || error.code === 'ESOCKET') {
      console.log('Connection lost, attempting to reconnect...');
      try {
        await initializeDatabase();
        // Retry the query once
        const result = await sqlPool.request().query(`
          SELECT
             *
          FROM [3DWarehouse]
          ORDER BY BinNo
        `);
        return result.recordset;
      } catch (retryError) {
        console.error('Retry failed:', retryError);
        throw retryError;
      }
    }
    
    throw error;
  }
}

// (Change detection removed; server broadcasts full dataset periodically)

// Monitor database and send all data to frontend
async function monitorDatabase() {
  if (!isMonitoring) return;
  
  try {
    const currentData = await getCurrentWarehouseData();
    
    // Always send current data to frontend - let frontend handle change detection
    const message = JSON.stringify({
      type: 'warehouse-data',
      data: currentData,
      timestamp: new Date().toISOString(),
      count: currentData.length
    });
    
    console.log(`Sending data to ${clients.size} clients: ${currentData.length} boxes at ${new Date().toLocaleTimeString()}`);
    
    clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
    
  } catch (error) {
    console.error('Error monitoring database:', error);
  }
}

// Start monitoring
function startMonitoring(intervalMs = 2000) {  // Faster polling - every 2 seconds
  if (isMonitoring) return;
  
  console.log(`Starting database monitoring with ${intervalMs}ms interval`);
  isMonitoring = true;
  
  // Start periodic monitoring immediately
  monitoringInterval = setInterval(monitorDatabase, intervalMs);
  
  // Send initial data immediately
  monitorDatabase();
}

// Stop monitoring
function stopMonitoring() {
  console.log('Stopping database monitoring');
  isMonitoring = false;
  
  if (monitoringInterval) {
    clearInterval(monitoringInterval);
    monitoringInterval = null;
  }
}

// WebSocket connection handling
wss.on('connection', (ws) => {
  console.log('New WebSocket client connected');
  clients.add(ws);
  
  // Send initial data to new client
  getCurrentWarehouseData().then(data => {
    ws.send(JSON.stringify({
      type: 'initial-data',
      data: data,
      timestamp: new Date().toISOString()
    }));
    
    // Start monitoring if this is the first client
    if (clients.size === 1) {
      startMonitoring();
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
        // Update SQL configuration
        sqlConfig = { ...sqlConfig, ...data.config };
        console.log('SQL configuration updated');
        
        // Reinitialize database connection
        initializeDatabase().then(success => {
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
      console.error('Error processing Socket message:', error);
    }
  });
  
  ws.on('close', () => {
    console.log('Socket client disconnected');
    clients.delete(ws);
    
    // Stop monitoring if no clients connected
    if (clients.size === 0) {
      stopMonitoring();
    }
  });
  
  ws.on('error', (error) => {
    console.error('Socket error:', error);
    clients.delete(ws);
  });
});

// REST API endpoints
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    clients: clients.size,
    monitoring: isMonitoring,
    database: sqlPool ? 'connected' : 'disconnected'
  });
});

app.post('/api/config', async (req, res) => {
  try {
    const { server, database, user, password, tableName } = req.body;
    
    sqlConfig = {
      ...sqlConfig,
      server: server || sqlConfig.server,
      database: database || sqlConfig.database,
      user: user || sqlConfig.user,
      password: password || sqlConfig.password
    };
    
    const success = await initializeDatabase();
    
    res.json({
      success,
      message: success ? 'Database configuration updated' : 'Failed to connect to database'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

app.get('/api/data', async (req, res) => {
  try {
    const data = await getCurrentWarehouseData();
    res.json({
      success: true,
      data,
      count: data.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Initialize and start server
async function startServer() {
  const PORT = process.env.PORT || 3002;  // Changed to port 3002
  
  // Initialize database connection
  await initializeDatabase();
  
  server.listen(PORT, () => {
    console.log(`Real-time Warehouse Server running on port ${PORT}`);
    console.log(`WebSocket endpoint: ws://localhost:${PORT}`);
    console.log(`REST API endpoint: http://localhost:${PORT}/api`);
  });
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down server...');
  stopMonitoring();
  
  if (sqlPool) {
    await sqlPool.close();
  }
  
  server.close(() => {
    console.log('Server stopped');
    process.exit(0);
  });
});

startServer().catch(console.error);
