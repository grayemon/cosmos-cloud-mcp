// Mock Cosmos-Server endpoint
const http = require('http');
const server = http.createServer((req, res) => {
  console.log(`[MOCK] ${req.method} ${req.url}`);
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ status: "ok", service: "cosmos" }));
});
server.listen(9999, () => console.log("Mock Cosmos at http://localhost:9999"));
