const sql = require('mssql');

// Test SQL Server connection with your settings
async function testConnection() {
  console.log('Testing SQL Server connection...');
  
  const config = {
    server: '127.0.0.1',
    port: 14330,
    database: 'Rockit',
    user: 'RFDataSystems',
    password: 'RFDataSystems',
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
  
  console.log('Connection config:', {
    server: config.server,
    port: config.port,
    database: config.database,
    user: config.user
  });
  
  try {
    console.log('Attempting to connect...');
    const pool = await sql.connect(config);
    console.log('✅ Successfully connected to SQL Server!');
    
    // Test database access
    console.log('Testing database access...');
    await pool.request().query('SELECT 1 as test');
    console.log('✅ Database access confirmed!');
    
    // Test table existence
    console.log('Testing table existence...');
    const result = await pool.request().query(`
      SELECT TOP 1 * FROM [Storage3D]
    `);
    console.log('✅ Table "Storage3D" found!');
    console.log('Sample record:', result.recordset[0]);
    
    // Get record count
    const countResult = await pool.request().query(`
      SELECT COUNT(*) as recordCount FROM [Storage3D]
    `);
    console.log(`✅ Table contains ${countResult.recordset[0].recordCount} records`);
    
    await pool.close();
    console.log('✅ Connection test completed successfully!');
    
  } catch (error) {
    console.error('❌ Connection test failed:');
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    
    // Provide specific guidance based on error
    if (error.code === 'ELOGIN') {
      console.log('\n💡 Troubleshooting tips:');
      console.log('- Check if user "RFDataSystems" exists in SQL Server');
      console.log('- Verify the password is correct');
      console.log('- Ensure the user has access to the "Rockit" database');
    } else if (error.code === 'ETIMEOUT' || error.code === 'ECONNREFUSED') {
      console.log('\n💡 Troubleshooting tips:');
      console.log('- Check if SQL Server Express is running');
      console.log('- Verify TCP/IP is enabled for SQLEXPRESS instance');
      console.log('- Check if port 14330 is configured and open');
      console.log('- Try using SQL Server Configuration Manager');
    } else if (error.code === 'ENOTFOUND') {
      console.log('\n💡 Troubleshooting tips:');
      console.log('- Check if SQL Server Express is installed');
      console.log('- Verify the instance name is correct (SQLEXPRESS)');
    } else if (error.message.includes('database')) {
      console.log('\n💡 Troubleshooting tips:');
      console.log('- Check if database "Rockit" exists');
      console.log('- Verify user has access to the database');
    }
  }
}

// Run the test
testConnection().then(() => {
  console.log('\nTest completed. Press any key to exit...');
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.on('data', process.exit.bind(process, 0));
});
