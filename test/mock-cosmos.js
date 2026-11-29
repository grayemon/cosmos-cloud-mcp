const http = require('http');

let requestCount = 0;

const server = http.createServer((req, res) => {
  requestCount++;
  const url = req.url;
  console.log(`[MOCK] ${req.method} ${url} (count: ${requestCount})`);
  
  res.writeHead(200, { 'Content-Type': 'application/json' });
  
  // Enhanced endpoints for remapped SDK paths
  if (url === '/cosmos/api/status') {
    res.end(JSON.stringify({ status: 'OK', data: { hostname: 'cosmos.ahente.pro', AVX: true, ConfigFolder: '/var/lib/cosmos', docker: true, CPU: 'amd64' } }));
  } else if (url === '/status') {
    res.end(JSON.stringify({ status: 'running', service: 'test-service', requestId: requestCount }));
  } else if (url.includes('/cosmos/api/servapps/') && url.endsWith('/logs')) {
    res.end(JSON.stringify({ status: 'OK', data: { logs: ['Log line 1', 'Log line 2', 'Log line 3'], tail: 10, service: url.split('/')[4] || 'unknown' } }));
  } else if (url.includes('/logs')) {
    res.end(JSON.stringify({ logs: ['Log line 1', 'Log line 2', 'Log line 3'], tail: 3, requestId: requestCount }));
  } else if (url === '/cosmos/api/images/pull') {
    res.end(JSON.stringify({ status: 'OK', data: { pulled: true, image: JSON.parse(req.body || '{}').image || 'unknown', containerId: 'c-' + requestCount } }));
  } else if (url === '/deploy' || url.includes('/manage/update')) {
    res.end(JSON.stringify({ updated: true, containerId: 'c-12345', status: 'updated', requestId: requestCount, body: JSON.parse(req.body || '{}') }));
  } else if (url === '/cosmos/api/servapps' && req.method === 'GET') {
    res.end(JSON.stringify({ status: 'OK', data: [{ containerId: 'c-1', serviceName: 'test-app', status: 'running', image: 'nginx:latest' }, { containerId: 'c-2', serviceName: 'home-assistant', status: 'running', image: 'nginx:1.2' }] }));
  } else if (url.match(/^\/cosmos\/api\/servapps\/[^/]+$/) && req.method === 'DELETE') {
    const serviceName = url.split('/').pop();
    res.end(JSON.stringify({ deleted: true, serviceName, status: 'deleted', requestId: requestCount }));
  } else if (url.match(/^\/cosmos\/api\/servapps\/[^/]+$/) && req.method === 'GET') {
    const serviceName = url.split('/').pop();
    res.end(JSON.stringify({ status: 'OK', data: { containerId: 'c-' + requestCount, serviceName, status: 'running', image: 'nginx:latest', requestId: requestCount } }));
  } else if (url === '/cosmos/api/servapps' && req.method === 'POST') {
    res.end(JSON.stringify({ status: 'OK', data: { created: true, containerId: 'c-' + requestCount, serviceName: JSON.parse(req.body || '{}').serviceName || 'unknown', image: JSON.parse(req.body || '{}').image || 'unknown', status: 'created' } }));
  } else if (url.includes('/manage/start')) {
    res.end(JSON.stringify({ deployed: true, containerId: 'c-12345', status: 'started', requestId: requestCount }));
  } else if (url.match(/^\/cosmos\/api\/servapps\/[^/]+$/) && req.method === 'DELETE') {
    const serviceName = url.split('/').pop();
    res.end(JSON.stringify({ deleted: true, serviceName, status: 'deleted', requestId: requestCount }));
  } else {
    res.end(JSON.stringify({ unknown: true, path: url, requestId: requestCount }));
  }
});

server.listen(9997, () => {
  console.log('Mock Cosmos-Server running at http://localhost:9997');
  console.log('Enhanced endpoints:');
  console.log('  GET  /cosmos/api/status     -> server status');
  console.log('  GET  /cosmos/api/servapps/{name}/logs -> logs');
  console.log('  POST /cosmos/api/images/pull     -> deploy');
  console.log('  GET  /status              -> legacy status');
});
