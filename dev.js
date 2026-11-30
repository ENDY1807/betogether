const { spawn } = require('child_process');
const path = require('path');

const srv = spawn(process.execPath, ['server.js'], { stdio: 'inherit' });
const viteBin = path.join(__dirname, 'node_modules', 'vite', 'bin', 'vite.js');
const vite = spawn(process.execPath, [viteBin], { stdio: 'inherit' });

function shutdown() {
  srv.kill();
  vite.kill();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
