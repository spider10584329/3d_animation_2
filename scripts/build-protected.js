const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Get the project root directory
const projectRoot = path.resolve(__dirname, '..');

// Change working directory to project root
process.chdir(projectRoot);

const { obfuscateJSFiles } = require('./obfuscate-renderer');
const { compileToBytenode } = require('./compile-bytecode');

async function buildProtected() {
  console.log('🔒 Starting protected build process...\n');
  
  try {
    // Step 1: Clean previous builds
    console.log('1️⃣ Cleaning previous builds...');
    if (fs.existsSync('./dist')) {
      fs.rmSync('./dist', { recursive: true, force: true });
    }
    console.log('✓ Cleaned dist directory\n');
    
    // Step 2: Build React app with Vite
    console.log('2️⃣ Building React application...');
    execSync('npm run build', { stdio: 'inherit' });
    console.log('✓ React build complete\n');
    
    // Step 3: Obfuscate renderer JavaScript (minimal for WebGL compatibility)
    console.log('3️⃣ Obfuscating renderer code with minimal settings...');
    obfuscateJSFiles('./dist');
    console.log('✓ Renderer obfuscation complete\n');
    
    // Step 4: Obfuscate main process files
    console.log('4️⃣ Obfuscating main process...');
    execSync('node scripts/obfuscate.js', { stdio: 'inherit' });
    console.log('✓ Main process obfuscation complete\n');
    
    // Step 5: Compile to bytecode (optional - most secure)
    console.log('5️⃣ Compiling to bytecode...');
    compileToBytenode();
    console.log('✓ Bytecode compilation complete\n');
    
    // Step 6: Copy additional protection files
    console.log('6️⃣ Setting up additional protections...');
    copyProtectionFiles();
    console.log('✓ Protection setup complete\n');
    
    // Step 7: Create production package.json
    console.log('7️⃣ Creating production package.json...');
    createProductionPackageJson();
    console.log('✓ Production package.json created\n');
    
    console.log('🎉 Protected build complete!');
    console.log('📁 Output directory: ./dist');
    console.log('🚀 Ready for Electron packaging');
    
  } catch (error) {
    console.error('❌ Build failed:', error.message);
    process.exit(1);
  }
}

function copyProtectionFiles() {
  // Copy protection scripts to dist
  const protectionFiles = [
    'src/protection/anti-debug.js'
  ];
  
  const distProtectionDir = './dist/protection';
  if (!fs.existsSync(distProtectionDir)) {
    fs.mkdirSync(distProtectionDir, { recursive: true });
  }
  
  protectionFiles.forEach(file => {
    if (fs.existsSync(file)) {
      const fileName = path.basename(file);
      fs.copyFileSync(file, path.join(distProtectionDir, fileName));
      console.log(`  ✓ Copied ${file}`);
    }
  });
}

function createProductionPackageJson() {
  const originalPackageJson = JSON.parse(fs.readFileSync('./package.json', 'utf8'));
  
  const productionPackageJson = {
    name: originalPackageJson.name,
    version: originalPackageJson.version,
    description: originalPackageJson.description,
    main: 'main-loader.js', // Use bytecode loader
    homepage: originalPackageJson.homepage,
    author: originalPackageJson.author,
    license: originalPackageJson.license,
    dependencies: {
      'bytenode': originalPackageJson.devDependencies?.bytenode || '^1.4.0'
    },
    engines: originalPackageJson.engines
  };
  
  fs.writeFileSync('./dist/package.json', JSON.stringify(productionPackageJson, null, 2));
}

// Run if called directly
if (require.main === module) {
  buildProtected();
}

module.exports = { buildProtected };
