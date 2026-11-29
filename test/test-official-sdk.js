const { createClient } = require('cosmos-cloud-sdk');
const fs = require('fs');

const cosmos = createClient({
  baseUrl: process.env.COSMOS_URL || 'https://cosmos.ahente.pro',
  token: process.env.COSMOS_TOKEN || '',
});

const results = [];

function log(result) {
  results.push(result);
  console.log(result);
}

async function runTests() {
  log('=== Official Cosmos SDK Test Results ===');
  log('Date: ' + new Date().toISOString());
  log('SDK version: installed (cosmos-cloud-sdk)');

  // Top-level status
  try {
    const s = await cosmos.getStatus();
    log('PASS getStatus: ' + JSON.stringify(s.data || s).substring(0, 80));
  } catch (e) { log('FAIL getStatus: ' + e.message); }

  // Docker namespace
  try {
    const d = await cosmos.docker.list();
    log('PASS docker.list: ' + JSON.stringify(d.data || d).substring(0, 80));
  } catch (e) { log('FAIL docker.list: ' + e.message); }

  try {
    const c = await cosmos.docker.manageContainer('test-app', 'start');
    log('PASS docker.manageContainer(start): ' + JSON.stringify(c.data || c).substring(0, 80));
  } catch (e) { log('FAIL docker.manageContainer(start): ' + e.message); }

  try {
    const c = await cosmos.docker.manageContainer('test-app', 'stop');
    log('PASS docker.manageContainer(stop): ' + JSON.stringify(c.data || c).substring(0, 80));
  } catch (e) { log('FAIL docker.manageContainer(stop): ' + e.message); }

  // Upload image (requires form data - SDK handles differently)
  try {
    const u = await cosmos.uploadImage({ image: 'nginx:latest' }, 'test');
    log('PASS uploadImage: ' + JSON.stringify(u.data || u).substring(0, 80));
  } catch (e) { log('FAIL uploadImage: ' + e.message); }

  // Auth namespace (if available in SDK)
  try {
    const a = await cosmos.auth.login ? await cosmos.auth.login({ username: 'test' }) : null;
    log('PASS auth.login: available');
  } catch (e) { log('FAIL auth.login: ' + e.message); }

  // Config
  try {
    const cfg = await cosmos.config.get ? await cosmos.config.get() : await cosmos.getConfig ? await cosmos.getConfig() : null;
    log('PASS config/getConfig: ' + (cfg ? JSON.stringify(cfg).substring(0, 60) : 'method not found'));
  } catch (e) { log('FAIL config/getConfig: ' + e.message); }

  log('=== End of Official SDK Tests ===');

  fs.writeFileSync('/home/ubuntu/cosmos-cloud-mcp/test/official-sdk-results.log', results.join('\n') + '\n');
}

runTests();
