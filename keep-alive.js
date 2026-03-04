import http from 'http';
import https from 'https';

// Configuration
const CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes
const PING_INTERVAL = 2 * 60 * 1000;  // 2 minutes

// Get the URLs to keep alive
const REPL_URL = process.env.REPL_URL || 'https://64e43f51-f433-4d17-b93b-3525c3824983-00-61p8teo4p9p.spock.replit.dev';
const LOCAL_URL = 'https://64e43f51-f433-4d17-b93b-3525c3824983-00-61p8teo4p9p.spock.replit.dev';

console.log('🚀 Keep-Alive Service Started');
console.log(`📍 REPL URL: ${REPL_URL || 'Not set'}`);
console.log(`📍 Local URL: ${LOCAL_URL}`);

// Wait 30 seconds before starting to let the server start properly
console.log('⏳ Waiting 30 seconds for server to start...');
setTimeout(() => {
  console.log('✅ Starting keep-alive checks...');
  keepAlive();
}, 30000);

function pingUrl(url) {
  return new Promise((resolve) => {
    const client = url.startsWith('https:') ? https : http;

    const options = {
      method: 'GET',
      timeout: 10000, // 10 seconds timeout
      headers: {
        'User-Agent': 'Keep-Alive-Service/1.0'
      }
    };

    const req = client.get(url + '/api/health', options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log(`✅ Ping successful: ${url} (${res.statusCode})`);
        resolve(true);
      });
    });

    req.on('error', (error) => {
      console.log(`❌ Ping failed: ${url} - ${error.message}`);
      resolve(false);
    });

    req.on('timeout', () => {
      console.log(`⏰ Ping timeout: ${url}`);
      req.destroy();
      resolve(false);
    });
  });
}

async function keepAlive() {
  console.log(`⏰ ${new Date().toLocaleString()} - Running keep-alive check...`);

  // Always ping local URL
  await pingUrl(LOCAL_URL);

  // Ping REPL URL if available
  if (REPL_URL) {
    await pingUrl(REPL_URL);
  }

  console.log('✨ Keep-alive cycle completed\n');
}

// Initial ping
//keepAlive();

// Set up intervals
setInterval(keepAlive, PING_INTERVAL);

// Keep the process alive
process.on('SIGINT', () => {
  console.log('\n🛑 Keep-Alive Service Stopped');
  process.exit(0);
});

process.on('uncaughtException', (error) => {
  console.error('💥 Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
});

console.log('🔄 Keep-alive intervals started');