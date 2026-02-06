#!/usr/bin/env node

/**
 * Test script for the MCP Demo Server
 * This script sends test requests to the MCP server and displays responses
 */

const { spawn } = require('child_process');

function testMcpServer() {
  console.log('🚀 Starting MCP Demo Server test...\n');

  // Start the MCP server
  const server = spawn('node', ['mcp-server.js'], {
    stdio: ['pipe', 'pipe', 'pipe']
  });

  let requestId = 1;

  // Helper function to send requests
  function sendRequest(method, params = {}) {
    const request = {
      jsonrpc: '2.0',
      id: requestId++,
      method: method,
      params: params
    };
    
    console.log(`📤 Sending: ${method}`);
    console.log(`   Request: ${JSON.stringify(request, null, 2)}`);
    
    server.stdin.write(JSON.stringify(request) + '\n');
  }

  // Handle server responses
  server.stdout.on('data', (data) => {
    const responses = data.toString().trim().split('\n').filter(line => line);
    
    responses.forEach(responseStr => {
      try {
        const response = JSON.parse(responseStr);
        console.log(`📥 Response:`, JSON.stringify(response, null, 2));
        console.log('');
      } catch (error) {
        console.log(`📥 Raw output: ${responseStr}`);
      }
    });
  });

  // Handle server errors
  server.stderr.on('data', (data) => {
    console.log(`🔧 Server: ${data.toString().trim()}`);
  });

  // Run test sequence
  setTimeout(() => {
    console.log('1️⃣ Testing initialize...');
    sendRequest('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'test-client', version: '1.0.0' }
    });
  }, 100);

  setTimeout(() => {
    console.log('2️⃣ Testing tools/list...');
    sendRequest('tools/list');
  }, 500);

  setTimeout(() => {
    console.log('3️⃣ Testing hello-world tool...');
    sendRequest('tools/call', {
      name: 'hello-world',
      arguments: { name: 'MCP Tester' }
    });
  }, 1000);

  setTimeout(() => {
    console.log('4️⃣ Testing get-time tool...');
    sendRequest('tools/call', {
      name: 'get-time',
      arguments: {}
    });
  }, 1500);

  setTimeout(() => {
    console.log('5️⃣ Testing echo-message tool...');
    sendRequest('tools/call', {
      name: 'echo-message',
      arguments: { message: 'Hello from test script!' }
    });
  }, 2000);

  setTimeout(() => {
    console.log('6️⃣ Testing get-extension-info tool...');
    sendRequest('tools/call', {
      name: 'get-extension-info',
      arguments: {}
    });
  }, 2500);

  // Clean up after tests
  setTimeout(() => {
    console.log('✅ Test completed! Shutting down server...');
    server.kill();
    process.exit(0);
  }, 3500);

  // Handle server exit
  server.on('close', (code) => {
    console.log(`🔚 MCP server exited with code ${code}`);
  });
}

// Run the test
testMcpServer();