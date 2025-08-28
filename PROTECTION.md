# 🔒 Application Protection System

This document outlines the comprehensive security measures implemented to protect your Electron desktop application from reverse engineering and unauthorized modification.

## 🛡️ Protection Layers

### 1. **Code Obfuscation**
- **JavaScript Obfuscator**: Advanced obfuscation with multiple techniques
- **Main Process**: Full obfuscation for Node.js backend code
- **Renderer Process**: Minimal obfuscation optimized for WebGL/Three.js compatibility
- **String Array Encoding**: RC4/Base64 encoding of string literals
- **Control Flow Flattening**: Makes code logic difficult to follow (main process only)
- **Dead Code Injection**: Adds fake code to confuse analyzers (main process only)
- **Self-Defending**: Code that detects tampering attempts (main process only)
- **WebGL Protection**: Preserves critical WebGL/Three.js function names and properties

### 2. **Bytecode Compilation**
- **Bytenode**: Compiles JavaScript to V8 bytecode (.jsc files)
- **Source Code Protection**: Original source is not included in final build
- **Performance**: Bytecode loads faster than interpreted JavaScript
- **Loader Scripts**: Separate loaders that require the bytecode

### 3. **Anti-Debugging Protection**
- **DevTools Detection**: Automatically detects if developer tools are open
- **Console Disabling**: Removes console output in production
- **Keyboard Shortcuts**: Blocks F12, Ctrl+Shift+I, etc.
- **Context Menu**: Disables right-click context menu
- **Debugger Detection**: Detects if a debugger is attached

### 4. **Runtime Protection**
- **Function Override**: Replaces toString() to hide function implementations
- **Global Cleanup**: Removes dangerous globals like eval(), Function()
- **Process Hiding**: Removes access to Node.js process object
- **Environment Checks**: Different behavior for development vs production

### 5. **Build-Time Security**
- **Source Map Removal**: No source maps in production builds
- **Comment Stripping**: All comments removed from code
- **Variable Mangling**: Variable names obfuscated
- **Asset Hashing**: File names randomized to prevent easy access

## 🚀 Build Commands

### Development (Unprotected)
```bash
npm run dev                    # Start development server
npm run electron-dev          # Run Electron in development mode
```

### Production (Protected)
```bash
npm run build:protected       # Full protected build
npm run electron-pack         # Package with standard protection
npm run electron-pack:secure  # Package with maximum security
```

### Individual Protection Steps
```bash
npm run obfuscate:main        # Obfuscate main process only
npm run obfuscate:renderer    # Obfuscate renderer process only  
npm run compile:bytecode      # Compile to bytecode only
npm run start:protected       # Run protected version
```

## 📁 Output Structure

After running `npm run build:protected`, you'll have:

```
dist/
├── assets/                   # Obfuscated React app files
│   ├── [hash].js            # Obfuscated JavaScript bundles
│   ├── [hash].css           # Minified stylesheets
│   └── [hash].[ext]         # Other assets
├── protection/              # Protection scripts
│   └── anti-debug.js        # Anti-debugging code
├── main.cjs                 # Obfuscated main process
├── main.jsc                 # Bytecode compiled main process
├── main-loader.js           # Bytecode loader for main
├── preload.js              # Obfuscated preload script
├── preload.jsc             # Bytecode compiled preload
├── preload-loader.js       # Bytecode loader for preload
├── package.json            # Production package.json
└── index.html              # Entry point
```

## ⚙️ Configuration Files

- `obfuscator.config.js` - JavaScript obfuscation settings
- `electron-builder-secure.json` - Secure packaging configuration
- `vite.config.js` - Build-time minification and optimization

## 🔧 Customization

### Adjusting Obfuscation Level
Edit `obfuscator.config.js` to modify:
- `controlFlowFlatteningThreshold`: Control flow complexity (0-1)
- `deadCodeInjectionThreshold`: Amount of fake code (0-1)
- `stringArrayThreshold`: String obfuscation level (0-1)
- `debugProtection`: Enable/disable anti-debugging

### Adding Custom Protection
1. Create new protection scripts in `src/protection/`
2. Import them in `main.jsx` or `main.cjs`
3. Add to the build process in `scripts/build-protected.js`

## ⚠️ Important Notes

### Development vs Production
- All protection features are **disabled in development** for debugging
- Use `NODE_ENV=production` to test protection features
- Never ship development builds to end users

### Performance Impact
- Obfuscated code is slightly larger and slower
- Bytecode compilation improves startup time
- Anti-debugging checks have minimal runtime impact

### Compatibility
- Protection works on Windows, macOS, and Linux
- Requires Node.js 16+ for bytecode compilation
- Some antivirus software may flag obfuscated code

## 🐛 Troubleshooting

### Build Fails
- Ensure all dependencies are installed: `npm install`
- Clear node_modules and reinstall if issues persist
- Check that all source files exist before obfuscation

### Runtime Errors
- Test with `npm run start:protected` before packaging
- Check console output (only visible in development)
- Verify all APIs are properly exposed in preload script

### False Positives
- Obfuscated code may trigger antivirus warnings
- Code signing certificates help reduce false positives
- Whitelist application in antivirus if needed

## 📚 Security Best Practices

1. **Never store secrets in frontend code** - Even obfuscated
2. **Use proper authentication** - Server-side validation
3. **Implement proper licensing** - Server-side license checks
4. **Regular updates** - Keep protection methods current
5. **Monitor for breaches** - Log suspicious activity

## 🔄 Updating Protection

To update protection libraries:
```bash
npm update javascript-obfuscator webpack-obfuscator terser-webpack-plugin
```

Regularly review and update obfuscation settings to stay ahead of reverse engineering tools.

---

**Remember**: No protection is 100% secure. These measures significantly increase the effort required to reverse engineer your application, but determined attackers may still find ways around them. Use multiple layers of protection and implement critical security on the server side.
