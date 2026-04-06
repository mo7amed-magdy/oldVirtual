#!/usr/bin/env node

const { spawn } = require('child_process');
const os = require('os');
const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// Log file for memory usage
const logFile = path.join(logsDir, `memory-${Date.now()}.log`);

// Memory monitoring function
function logMemoryUsage() {
  const memUsage = process.memoryUsage();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  
  const logEntry = {
    timestamp: new Date().toISOString(),
    process: {
      rss: `${(memUsage.rss / 1024 / 1024).toFixed(2)} MB`,
      heapTotal: `${(memUsage.heapTotal / 1024 / 1024).toFixed(2)} MB`,
      heapUsed: `${(memUsage.heapUsed / 1024 / 1024).toFixed(2)} MB`,
      external: `${(memUsage.external / 1024 / 1024).toFixed(2)} MB`,
    },
    system: {
      total: `${(totalMem / 1024 / 1024).toFixed(2)} MB`,
      used: `${(usedMem / 1024 / 1024).toFixed(2)} MB`,
      free: `${(freeMem / 1024 / 1024).toFixed(2)} MB`,
      usage: `${((usedMem / totalMem) * 100).toFixed(2)}%`
    }
  };
  
  // Log to file
  fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n');
  
  // Console output
  console.clear();
  console.log(`🔍 Memory Monitor - ${new Date().toLocaleTimeString()}`);
  console.log('─'.repeat(50));
  console.log('📊 Process Memory:');
  console.log(`  RSS:       ${logEntry.process.rss}`);
  console.log(`  Heap Total:${logEntry.process.heapTotal}`);
  console.log(`  Heap Used: ${logEntry.process.heapUsed}`);
  console.log(`  External:  ${logEntry.process.external}`);
  console.log('');
  console.log('💻 System Memory:');
  console.log(`  Total: ${logEntry.system.total}`);
  console.log(`  Used:  ${logEntry.system.used}`);
  console.log(`  Free:  ${logEntry.system.free}`);
  console.log(`  Usage: ${logEntry.system.usage}`);
  console.log('─'.repeat(50));
  console.log(`📝 Log file: ${logFile}`);
}

// Start Next.js dev server
const nextDev = spawn('npm', ['run', 'dev'], {
  stdio: 'inherit',
  shell: true
});

// Monitor memory every 5 seconds
const memoryInterval = setInterval(logMemoryUsage, 5000);

// Initial memory log
logMemoryUsage();

// Handle process termination
nextDev.on('close', (code) => {
  clearInterval(memoryInterval);
  console.log(`\n📋 Memory monitoring stopped. Log saved to: ${logFile}`);
  process.exit(code);
});

// Handle Ctrl+C
process.on('SIGINT', () => {
  clearInterval(memoryInterval);
  nextDev.kill('SIGINT');
  console.log(`\n📋 Memory monitoring stopped. Log saved to: ${logFile}`);
  process.exit(0);
});
