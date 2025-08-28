const JavaScriptObfuscator = require('javascript-obfuscator');
const fs = require('fs');
const path = require('path');

// Get the project root directory
const projectRoot = path.resolve(__dirname, '..');
const obfuscatorConfig = require(path.join(projectRoot, 'obfuscator.config.js'));

// Files to obfuscate (relative to project root)
const filesToObfuscate = [
  path.join(projectRoot, 'main.cjs'),
  path.join(projectRoot, 'preload.js')
];

// Create dist directory if it doesn't exist
const distPath = path.join(projectRoot, 'dist');
if (!fs.existsSync(distPath)) {
  fs.mkdirSync(distPath);
}

console.log('Starting obfuscation process...');

filesToObfuscate.forEach(filePath => {
  if (fs.existsSync(filePath)) {
    console.log(`Obfuscating ${filePath}...`);
    
    const sourceCode = fs.readFileSync(filePath, 'utf8');
    
    const obfuscatedCode = JavaScriptObfuscator.obfuscate(sourceCode, {
      ...obfuscatorConfig,
      sourceMap: false,
      sourceMapMode: 'separate'
    }).getObfuscatedCode();
    
    // Save obfuscated file
    const fileName = path.basename(filePath);
    const outputPath = path.join(distPath, fileName);
    fs.writeFileSync(outputPath, obfuscatedCode);
    
    console.log(`✓ ${filePath} -> ${outputPath}`);
  } else {
    console.warn(`Warning: ${filePath} not found`);
  }
});

console.log('Obfuscation complete!');
