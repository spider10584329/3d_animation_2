const bytenode = require('bytenode');
const fs = require('fs');
const path = require('path');

// Create protected main files using bytecode compilation
function compileToBytenode() {
  console.log('Compiling to bytecode for maximum protection...');
  
  // Get the project root directory
  const projectRoot = path.resolve(__dirname, '..');
  
  const filesToCompile = [
    { src: path.join(projectRoot, 'main.cjs'), dist: path.join(projectRoot, 'dist', 'main.jsc') },
    { src: path.join(projectRoot, 'preload.js'), dist: path.join(projectRoot, 'dist', 'preload.jsc') }
  ];
  
  // Create dist directory if it doesn't exist
  const distPath = path.join(projectRoot, 'dist');
  if (!fs.existsSync(distPath)) {
    fs.mkdirSync(distPath);
  }
  
  filesToCompile.forEach(({ src, dist }) => {
    if (fs.existsSync(src)) {
      try {
        console.log(`Compiling ${src} to bytecode...`);
        
        // Compile to bytecode
        bytenode.compileFile(src, dist);
        
        console.log(`✓ ${src} -> ${dist}`);
      } catch (error) {
        console.error(`Error compiling ${src}:`, error.message);
      }
    } else {
      console.warn(`Warning: ${src} not found`);
    }
  });
  
  // Create loader files that require the bytecode
  createLoaderFiles();
  
  console.log('Bytecode compilation complete!');
}

function createLoaderFiles() {
  // Get the project root directory
  const projectRoot = path.resolve(__dirname, '..');
  
  // Create main loader with fallback
  const mainLoader = `
// Bytecode loader for main process with fallback
try {
  require('bytenode');
  require('./main.jsc');
} catch (error) {
  console.log('Bytecode failed, falling back to obfuscated code');
  require('./main.cjs');
}
`;
  
  // Create preload loader with fallback
  const preloadLoader = `
// Bytecode loader for preload script with fallback
try {
  require('bytenode');
  module.exports = require('./preload.jsc');
} catch (error) {
  console.log('Bytecode failed, falling back to obfuscated preload');
  module.exports = require('./preload.js');
}
`;
  
  fs.writeFileSync(path.join(projectRoot, 'dist', 'main-loader.js'), mainLoader);
  fs.writeFileSync(path.join(projectRoot, 'dist', 'preload-loader.js'), preloadLoader);
  
  console.log('✓ Created bytecode loaders');
}

// Export for use in build scripts
module.exports = { compileToBytenode };

// Run if called directly
if (require.main === module) {
  compileToBytenode();
}
