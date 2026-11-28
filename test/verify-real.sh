#!/bin/bash
set -e
echo "=== Real Endpoint SDK Verification ==="
echo "COSMOS_URL: ${COSMOS_URL:-https://cosmos.ahente.pro}"
echo "COSMOS_TOKEN: ${COSMOS_TOKEN:+set (redacted)}"

# Use the token directly if env isn't picked up
cd /home/ubuntu/cosmos-cloud-mcp
node -e "
const { cosmosRequest } = require('./dist/sdk-wrapper.js');
// Try a few possible paths
const paths = ['/cosmos/api/status', '/api/status', '/status'];
async function test() {
  for (const path of paths) {
    try {
      const r = await cosmosRequest(path);
      console.log('SUCCESS at ' + path + ':', JSON.stringify(r));
      return;
    } catch (e) {
      console.log('FAILED at ' + path + ':', e.message);
    }
  }
  process.exit(1);
}
test();
"
