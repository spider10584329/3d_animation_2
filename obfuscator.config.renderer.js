// Minimal obfuscation config for Three.js/WebGL compatibility
module.exports = {
  compact: true,
  controlFlowFlattening: false,
  deadCodeInjection: false,
  debugProtection: false,
  debugProtectionInterval: 0,
  disableConsoleOutput: false,
  identifierNamesGenerator: 'mangled',
  log: false,
  numbersToExpressions: false,
  renameGlobals: false,
  selfDefending: false,
  simplify: true,
  splitStrings: false,
  stringArray: false,
  stringArrayCallsTransform: false,
  stringArrayEncoding: [],
  stringArrayThreshold: 0,
  transformObjectKeys: false,
  unicodeEscapeSequence: false,
  target: 'browser',
  ignoreRequireImports: true,
  reservedNames: [
    // Preserve critical WebGL/Three.js names
    'canvas', 'getContext', 'webgl', 'webgl2',
    'THREE', 'scene', 'camera', 'renderer', 'geometry', 'material', 'mesh',
    'WebGLRenderingContext', 'WebGL2RenderingContext',
    'requestAnimationFrame', 'cancelAnimationFrame',
    'addEventListener', 'removeEventListener',
    'clientWidth', 'clientHeight', 'offsetWidth', 'offsetHeight',
    'devicePixelRatio', 'innerWidth', 'innerHeight',
    'React', 'ReactDOM', 'useState', 'useEffect', 'useCallback', 
    'useMemo', 'useRef', 'useContext', 'Component', 'render',
    'props', 'state', 'setState', 'default', 'exports', 'module'
  ]
};
