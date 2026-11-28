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
  } else if (url === '/deploy' || url.includes('/manage/')) {
    res.end(JSON.stringify({ deployed: true, containerId: 'c-12345', status: 'started', requestId: requestCount }));
  } else {
    res.end(JSON.stringify({ unknown: true, path: url, requestId: requestCount }));
  }
});

server.listen(9998, () => {
  console.log('Mock Cosmos-Server running at http://localhost:9998');
  console.log('Enhanced endpoints:');
  console.log('  GET  /cosmos/api/status     -> server status');
  console.log('  GET  /cosmos/api/servapps/{name}/logs -> logs');
  console.log('  POST /cosmos/api/images/pull     -> deploy');
  console.log('  GET  /status              -> legacy status');
});
