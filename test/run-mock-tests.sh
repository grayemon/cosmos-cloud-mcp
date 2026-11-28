#!/bin/bash
cd /home/ubuntu/cosmos-cloud-mcp
pkill -f "node test/mock-cosmos.js" 2>/dev/null
sleep 0.5
node test/mock-cosmos.js > /tmp/mock-cosmos.log 2>&1 &
MOCK_PID=$!
sleep 1.5
echo "Mock PID: $MOCK_PID"
node test/test-tools-mock.js
RC=$?
kill $MOCK_PID 2>/dev/null
echo "Exit code: $RC"
exit $RC
