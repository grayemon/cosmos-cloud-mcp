const http = require('http');

let requestCount = 0;

const server = http.createServer((req, res) => {
  requestCount++;
  const url = req.url;
  
  // Headers for JSON response
  res.writeHead(200, { 'Content-Type': 'application/json' });
  
  // Distinct responses for each tool
  if (url.includes('/status') || url.includes('/status')) {
    res.end(JSON.stringify({ status: 'running', service: 'test-service', requestId: requestCount }));
  } else if (url.includes('/logs')) {
    res.end(JSON.stringify({ logs: ['Log line 1', 'Log line 2', 'Log line 3'], tail: 3, requestId: requestCount }));
  } else if (url.includes('/deploy')) {
    res.end(JSON.stringify({ deployed: true, containerId: 'c-12345', status: 'started', requestId: requestCount }));
  } else {
    res.end(JSON.stringify({ unknown: true, path: url, requestId: requestCount }));
  }
});

server.listen(9999, () => {
  console.log('Mock Cosmos-Server running at http://localhost:9999');
  console.log('Endpoints:');
  console.log('  GET /status           -> service status');
  console.log('  GET /logs             -> recent logs');
  console.log('  POST /deploy          -> deployment result');
});
