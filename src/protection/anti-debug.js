// Anti-debugging and tampering protection
(function() {
  'use strict';
  
  // Detect DevTools
  let devtools = {
    open: false,
    orientation: null
  };
  
  const threshold = 160;
  
  setInterval(function() {
    if (window.outerHeight - window.innerHeight > threshold || 
        window.outerWidth - window.innerWidth > threshold) {
      if (!devtools.open) {
        devtools.open = true;
        // Close application or redirect
        if (typeof window !== 'undefined' && window.electronAPI) {
          window.electronAPI.closeApp();
        } else {
          window.location.href = 'about:blank';
        }
      }
    } else {
      devtools.open = false;
    }
  }, 500);
  
  // Disable right-click context menu
  document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
    return false;
  });
  
  // Disable F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U
  document.addEventListener('keydown', function(e) {
    // F12
    if (e.keyCode === 123) {
      e.preventDefault();
      return false;
    }
    
    // Ctrl+Shift+I
    if (e.ctrlKey && e.shiftKey && e.keyCode === 73) {
      e.preventDefault();
      return false;
    }
    
    // Ctrl+Shift+J
    if (e.ctrlKey && e.shiftKey && e.keyCode === 74) {
      e.preventDefault();
      return false;
    }
    
    // Ctrl+U
    if (e.ctrlKey && e.keyCode === 85) {
      e.preventDefault();
      return false;
    }
    
    // Ctrl+Shift+C
    if (e.ctrlKey && e.shiftKey && e.keyCode === 67) {
      e.preventDefault();
      return false;
    }
  });
  
  // Console warning
  console.clear();
  console.log('%c⚠️ WARNING', 'color: red; font-size: 30px; font-weight: bold;');
  console.log('%c🚫 Unauthorized access to this application is prohibited.', 'color: red; font-size: 16px;');
  console.log('%c🔒 This application is protected by advanced security measures.', 'color: red; font-size: 16px;');
  
  // Anti-debugging techniques
  let isDebugging = false;
  
  // Check for debugging
  function detectDebugger() {
    const start = new Date().getTime();
    debugger;
    const end = new Date().getTime();
    
    if (end - start > 100) {
      isDebugging = true;
      if (typeof window !== 'undefined' && window.electronAPI) {
        window.electronAPI.closeApp();
      }
    }
  }
  
  // Run detection periodically
  setInterval(detectDebugger, 1000);
  
  // Detect if running in development mode
  if (process && process.env && process.env.NODE_ENV === 'development') {
    console.log('🔧 Development mode detected - security checks disabled');
    return;
  }
  
  // Function integrity check
  const originalConsole = {
    log: console.log,
    warn: console.warn,
    error: console.error,
    info: console.info,
    debug: console.debug
  };
  
  // Override console methods
  Object.keys(originalConsole).forEach(method => {
    console[method] = function() {
      // Silently ignore console calls in production
    };
  });
  
  // Prevent function toString inspection
  Function.prototype.toString = function() {
    return 'function() { [native code] }';
  };
  
})();
