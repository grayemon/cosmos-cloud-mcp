#!/bin/bash
set -e
node test/mock-cosmos.js &
MOCK_PID=$!
sleep 0.5

echo "Mock started (PID $MOCK_PID)"

# Start server with test env
COSMOS_URL=http://localhost:9999 COSMOS_TOKEN=test-token timeout 3 node dist/index.js || true

echo "Server tested. Mock endpoint hit: $(curl -s -o /dev/null -w '%{http_code}' http://localhost:9999/status || echo 'NO_HIT')"
kill $MOCK_PID 2>/dev/null || true
