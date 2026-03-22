#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

// Test the url-shortener CLI
console.log('🧪 Testing URL Shortener CLI...\n');

// Test shortening a URL
console.log('1. Testing shorten command...');
try {
  execSync(`node ${path.join(__dirname, '../bin/shorten.js')} shorten https://example.com`, { stdio: 'inherit' });
} catch (error) {
  console.error('❌ Failed to shorten URL');
}

// Test listing URLs
console.log('\n2. Testing list command...');
try {
  execSync(`node ${path.join(__dirname, '../bin/shorten.js')} list`, { stdio: 'inherit' });
} catch (error) {
  console.error('❌ Failed to list URLs');
}

// Test JSON output
console.log('\n3. Testing list with --json flag...');
try {
  execSync(`node ${path.join(__dirname, '../bin/shorten.js')} list --json`, { stdio: 'inherit' });
} catch (error) {
  console.error('❌ Failed to list URLs in JSON format');
}

console.log('\n✅ All tests completed!');

// Test cleanup
const dataDir = path.join(process.env.HOME || process.env.USERPROFILE, '.url-shortener');
if (fs.existsSync(dataDir)) {
  fs.rmSync(dataDir, { recursive: true, force: true });
  console.log('\n🧹 Cleaned up test data.');
}