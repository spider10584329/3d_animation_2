const JavaScriptObfuscator = require('javascript-obfuscator');
const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Get the project root directory
const projectRoot = path.resolve(__dirname, '..');
const rendererObfuscatorConfig = require(path.join(projectRoot, 'obfuscator.config.renderer.js'));

function obfuscateJSFiles(distPath) {
  console.log('Post-build obfuscation starting...');
  
  // Resolve the absolute path
  const absoluteDistPath = path.resolve(distPath);
  
  // Find all JS files in dist
  const jsFiles = glob.sync(`${absoluteDistPath}/assets/*.js`);
  
  jsFiles.forEach(filePath => {
    try {
      console.log(`Obfuscating ${filePath}...`);
      
      const sourceCode = fs.readFileSync(filePath, 'utf8');
      
      // Skip if already obfuscated or too small
      if (sourceCode.includes('_0x') || sourceCode.length < 100) {
        console.log(`Skipping ${filePath} (already obfuscated or too small)`);
        return;
      }
      
      const obfuscatedCode = JavaScriptObfuscator.obfuscate(sourceCode, rendererObfuscatorConfig).getObfuscatedCode();
      
      fs.writeFileSync(filePath, obfuscatedCode);
      console.log(`✓ Obfuscated ${filePath}`);
      
    } catch (error) {
      console.error(`Error obfuscating ${filePath}:`, error.message);
    }
  });
  
  console.log('Post-build obfuscation complete!');
}

// Export for use in build scripts
module.exports = { obfuscateJSFiles, rendererObfuscatorConfig };

// Run if called directly
if (require.main === module) {
  const distPath = './dist';
  if (fs.existsSync(distPath)) {
    obfuscateJSFiles(distPath);
  } else {
    console.error('Dist directory not found. Run npm run build first.');
  }
}
