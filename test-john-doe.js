#!/usr/bin/env node

/**
 * Test the hello-world method with 'John Doe'
 */

const { spawn } = require('child_process');

function testHelloWorldWithJohnDoe() {
  console.log('🚀 Testing hello-world method with John Doe...\n');

  // Start the MCP server
  const server = spawn('node', ['mcp-server.js'], {
    stdio: ['pipe', 'pipe', 'pipe']
  });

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

  // Test hello-world with John Doe
  setTimeout(() => {
    const request = {
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: {
        name: 'hello-world',
        arguments: { name: 'John Doe' }
      }
    };
    
    console.log(`📤 Calling hello-world method with name: "John Doe"`);
    console.log(`   Request: ${JSON.stringify(request, null, 2)}`);
    
    server.stdin.write(JSON.stringify(request) + '\n');
  }, 500);

  // Clean up after test
  setTimeout(() => {
    console.log('✅ Test completed! Shutting down server...');
    server.kill();
    process.exit(0);
  }, 2000);

  // Handle server exit
  server.on('close', (code) => {
    console.log(`🔚 MCP server exited with code ${code}`);
  });
}

// Run the test
testHelloWorldWithJohnDoe();