#!/usr/bin/env node

const { Command } = require('commander');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const program = new Command();

// Data file path
const DATA_DIR = path.join(process.env.HOME || process.env.USERPROFILE, '.url-shortener');
const DATA_FILE = path.join(DATA_DIR, 'urls.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Load URLs from file
function loadUrls() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(data);
    }
    return {};
  } catch (error) {
    console.error('Error loading URLs:', error.message);
    return {};
  }
}

// Save URLs to file
function saveUrls(urls) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(urls, null, 2));
  } catch (error) {
    console.error('Error saving URLs:', error.message);
  }
}

// Shorten URL using TinyURL API
async function shortenUrl(longUrl) {
  try {
    const response = await axios.get(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(longUrl)}`);
    return response.data;
  } catch (error) {
    throw new Error('Failed to shorten URL. Please check the URL and try again.');
  }
}

// Expand URL using TinyURL API
async function expandUrl(shortUrl) {
  try {
    const response = await axios.get(shortUrl, {
      maxRedirects: 5,
      validateStatus: function (status) {
        return status < 400;
      }
    });
    return response.request.res.responseUrl;
  } catch (error) {
    throw new Error('Failed to expand URL. Please check the URL and try again.');
  }
}

program
  .name('shorten')
  .description('A command-line URL shortener')
  .version('1.0.0');

program
  .command('shorten')
  .description('Shorten a URL')
  .argument('<url>', 'URL to shorten')
  .action(async (url) => {
    try {
      const shortUrl = await shortenUrl(url);
      const urls = loadUrls();
      
      // Store the mapping
      const id = Date.now().toString();
      urls[id] = {
        original: url,
        shortened: shortUrl,
        createdAt: new Date().toISOString()
      };
      
      saveUrls(urls);
      
      console.log(`✅ URL shortened successfully!`);
      console.log(`🔗 Original: ${url}`);
      console.log(`🔗 Shortened: ${shortUrl}`);
      console.log(`💾 ID: ${id} (stored for future reference)`);
    } catch (error) {
      console.error(`❌ ${error.message}`);
    }
  });

program
  .command('expand')
  .description('Expand a shortened URL')
  .argument('<url>', 'Shortened URL to expand')
  .action(async (url) => {
    try {
      const originalUrl = await expandUrl(url);
      console.log(`✅ URL expanded successfully!`);
      console.log(`🔗 Shortened: ${url}`);
      console.log(`🔗 Original: ${originalUrl}`);
    } catch (error) {
      console.error(`❌ ${error.message}`);
    }
  });

program
  .command('list')
  .description('List all stored shortened URLs')
  .option('-j, --json', 'Output in JSON format')
  .action((options) => {
    const urls = loadUrls();
    const urlList = Object.entries(urls);
    
    if (urlList.length === 0) {
      console.log('No stored URLs found.');
      return;
    }
    
    if (options.json) {
      console.log(JSON.stringify(urls, null, 2));
      return;
    }
    
    console.log('\n📋 Stored URLs:');
    urlList.forEach(([id, data]) => {
      const date = new Date(data.createdAt).toLocaleDateString();
      console.log(`[${id}] ${data.shortened} → ${data.original} (Created: ${date})`);
    });
  });

program
  .command('delete')
  .description('Delete a stored URL')
  .argument('<id>', 'URL ID to delete')
  .action((id) => {
    const urls = loadUrls();
    
    if (!urls[id]) {
      console.error(`❌ URL with ID ${id} not found.`);
      return;
    }
    
    const deletedUrl = urls[id];
    delete urls[id];
    saveUrls(urls);
    
    console.log(`🗑️ URL deleted:`);
    console.log(`🔗 Shortened: ${deletedUrl.shortened}`);
    console.log(`🔗 Original: ${deletedUrl.original}`);
  });

program.parse();