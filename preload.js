// preload.js
const { contextBridge, ipcRenderer } = require('electron');

// Production security check
if (process.env.NODE_ENV !== 'development') {
  // Disable console in production
  console.log = () => {};
  console.warn = () => {};
  console.error = () => {};
  console.info = () => {};
  console.debug = () => {};
  
  // Override global functions that could be used for inspection
  window.eval = undefined;
  window.Function = undefined;
  
  // Prevent access to Node.js process object
  delete global.process;
  delete global.Buffer;
  delete global.clearImmediate;
  delete global.clearInterval;
  delete global.clearTimeout;
  delete global.setImmediate;
  delete global.setInterval;
  delete global.setTimeout;
}

console.log('Preload script is running...');

// Expose SQL Server API to renderer process securely
contextBridge.exposeInMainWorld('sqlServerAPI', {
  connect: async (config) => {
    console.log('SQL connect called from renderer');
    return await ipcRenderer.invoke('sql-connect', config);
  },
  query: async (query) => {
    console.log('SQL query called from renderer');
    return await ipcRenderer.invoke('sql-query', query);
  },
  disconnect: async () => {
    console.log('SQL disconnect called from renderer');
    return await ipcRenderer.invoke('sql-disconnect');
  },
  getTables: async () => {
    console.log('SQL getTables called from renderer');
    return await ipcRenderer.invoke('sql-get-tables');
  },
  getColumns: async (tableName) => {
    console.log('SQL getColumns called from renderer');
    return await ipcRenderer.invoke('sql-get-columns', tableName);
  }
});

// Expose WebSocket Server API to renderer process securely
contextBridge.exposeInMainWorld('webSocketServerAPI', {
  createServer: async (config) => {
    console.log('WebSocket createServer called from renderer');
    return await ipcRenderer.invoke('websocket-create-server', config);
  },
  stopServer: async () => {
    console.log('WebSocket stopServer called from renderer');
    return await ipcRenderer.invoke('websocket-stop-server');
  },
  getServerStatus: async () => {
    console.log('WebSocket getServerStatus called from renderer');
    return await ipcRenderer.invoke('websocket-get-status');
  }
});

// Expose security API for anti-debugging
contextBridge.exposeInMainWorld('electronAPI', {
  closeApp: () => {
    ipcRenderer.invoke('app-close');
  }
});

console.log('APIs exposed to renderer process');
