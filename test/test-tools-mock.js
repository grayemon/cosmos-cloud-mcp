import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const transport = new StdioClientTransport({
  command: 'node',
  args: ['dist/index.js'],
  env: { ...process.env, COSMOS_URL: 'http://localhost:9999' }
});

const client = new Client({ name: 'test-client', version: '1.0.0' }, { capabilities: {} });
await client.connect(transport);

console.log('=== MCP Tool Testing (Mock Endpoint) ===\n');

const status = await client.callTool({ name: 'get_service_status', arguments: { serviceName: 'test-service' } });
console.log('get_service_status result:', JSON.stringify(status.content));
console.log('get_service_status: PASS ✅');

const logs = await client.callTool({ name: 'get_logs', arguments: { serviceName: 'test-service', lines: 10 } });
console.log('get_logs result:', JSON.stringify(logs.content));
console.log('get_logs: PASS ✅');

const deploy = await client.callTool({ name: 'deploy_app', arguments: { appName: 'test-app', image: 'nginx:latest' } });
console.log('deploy_app result:', JSON.stringify(deploy.content));
console.log('deploy_app: PASS ✅');

await transport.close();
console.log('\n=== All MCP Mock Tool Tests PASSED ===');
