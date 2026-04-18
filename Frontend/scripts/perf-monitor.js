#!/usr/bin/env node

const { spawn } = require('child_process');
const os = require('os');
const fs = require('fs');
const path = require('path');

const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

const perfLog = path.join(logsDir, `performance-${Date.now()}.log`);

function getCPUUsage() {
  const cpus = os.cpus();
  let totalIdle = 0;
  let totalTick = 0;

  cpus.forEach(cpu => {
    for (let type in cpu.times) totalTick += cpu.times[type];
    totalIdle += cpu.times.idle;
  });

  return { idle: totalIdle, total: totalTick, cores: cpus.length };
}

let previousCPU = getCPUUsage();

function logPerformance() {
  const memUsage = process.memoryUsage();
  const currentCPU = getCPUUsage();
  const idleDiff = currentCPU.idle - previousCPU.idle;
  const totalDiff = currentCPU.total - previousCPU.total;
  const cpuUsage = 100 - (idleDiff / totalDiff * 100);

  previousCPU = currentCPU;

  const perfData = {
    timestamp: new Date().toISOString(),
    memory: {
      rss: `${(memUsage.rss / 1024 / 1024).toFixed(2)} MB`,
      heapUsed: `${(memUsage.heapUsed / 1024 / 1024).toFixed(2)} MB`,
      heapTotal: `${(memUsage.heapTotal / 1024 / 1024).toFixed(2)} MB`,
    },
    cpu: {
      usage: `${cpuUsage.toFixed(2)}%`,
      cores: currentCPU.cores
    },
    system: {
      platform: os.platform(),
      arch: os.arch(),
      nodeVersion: process.version,
      uptime: `${(os.uptime() / 3600).toFixed(2)}h`
    }
  };

  fs.appendFileSync(perfLog, JSON.stringify(perfData) + '\n');

  console.clear();
  console.log(`⚡ Performance Monitor - ${new Date().toLocaleTimeString()}`);
  console.log('═'.repeat(60));
  console.log('💾 Memory Usage:');
  console.log(`  RSS:        ${perfData.memory.rss}`);
  console.log(`  Heap Used:  ${perfData.memory.heapUsed}`);
  console.log(`  Heap Total: ${perfData.memory.heapTotal}`);
  console.log('');
  console.log('🖥️  CPU Usage:');
  console.log(`  Usage:      ${perfData.cpu.usage}`);
  console.log(`  Cores:      ${perfData.cpu.cores}`);
  console.log('');
  console.log('🔧 System Info:');
  console.log(`  Platform:   ${perfData.system.platform}`);
  console.log(`  Arch:       ${perfData.system.arch}`);
  console.log(`  Node:       ${perfData.system.nodeVersion}`);
  console.log(`  Uptime:     ${perfData.system.uptime}`);
  console.log('═'.repeat(60));
  console.log(`📊 Log: ${perfLog}`);
}

const nextDev = spawn('npm', ['run', 'dev'], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, NODE_OPTIONS: '--inspect' }
});

const perfInterval = setInterval(logPerformance, 3000);
logPerformance();

nextDev.on('close', (code) => {
  clearInterval(perfInterval);
  console.log(`\n📈 Performance monitoring stopped. Log: ${perfLog}`);
  process.exit(code);
});

process.on('SIGINT', () => {
  clearInterval(perfInterval);
  nextDev.kill('SIGINT');
  console.log(`\n📈 Performance monitoring stopped. Log: ${perfLog}`);
  process.exit(0);
});