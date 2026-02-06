#!/usr/bin/env node

/**
 * Standalone MCP Demo Server
 * This server implements the Model Context Protocol with simple demo tools
 */

const readline = require('readline');

// MCP Server configuration
const server = {
  name: 'demo-mcp-server',
  version: '1.0.0',
  tools: [
    {
      name: 'hello-world',
      description: 'Returns a hello world greeting, optionally with a custom name',
      inputSchema: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Name to greet (optional)' }
        }
      }
    },
    {
      name: 'get-time',
      description: 'Returns the current date and time',
      inputSchema: { type: 'object', properties: {} }
    },
    {
      name: 'echo-message',
      description: 'Echoes back the provided message',
      inputSchema: {
        type: 'object',
        properties: {
          message: { type: 'string', description: 'Message to echo back' }
        },
        required: ['message']
      }
    },
    {
      name: 'get-extension-info',
      description: 'Returns information about this demo extension',
      inputSchema: { type: 'object', properties: {} }
    }
  ]
};

// Tool implementations
function handleToolCall(toolName, args) {
  switch (toolName) {
    case 'hello-world':
      const name = args.name || 'World';
      return `Hello, ${name}! This is a response from the MCP demo server.`;
      
    case 'get-time':
      return `Current time: ${new Date().toLocaleString()}`;
      
    case 'echo-message':
      return `Echo: ${args.message || 'No message provided'}`;
      
    case 'get-extension-info':
      return {
        name: 'VS Code MCP Demo Server',
        version: '1.0.0',
        description: 'Standalone MCP server with demo tools',
        availableTools: server.tools.map(t => t.name),
        status: 'running',
        protocol: 'MCP v2024-11-05'
      };
      
    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
}

// JSON-RPC request handler
function handleRequest(req) {
  switch (req.method) {
    case 'initialize':
      return {
        jsonrpc: '2.0',
        id: req.id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: server
        }
      };

    case 'tools/list':
      return {
        jsonrpc: '2.0',
        id: req.id,
        result: { tools: server.tools }
      };

    case 'tools/call':
      const toolName = req.params.name;
      const args = req.params.arguments || {};
      const result = handleToolCall(toolName, args);
      
      return {
        jsonrpc: '2.0',
        id: req.id,
        result: {
          content: [{
            type: 'text',
            text: typeof result === 'string' ? result : JSON.stringify(result, null, 2)
          }]
        }
      };

    default:
      return {
        jsonrpc: '2.0',
        id: req.id,
        error: { code: -32601, message: 'Method not found' }
      };
  }
}

// Set up STDIO communication
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function sendResponse(response) {
  console.log(JSON.stringify(response));
}

// Handle incoming requests
rl.on('line', (line) => {
  if (!line.trim()) return;
  
  try {
    const req = JSON.parse(line);
    const response = handleRequest(req);
    sendResponse(response);
  } catch (error) {
    const errorResponse = {
      jsonrpc: '2.0',
      id: req?.id || null,
      error: { 
        code: -32700, 
        message: `Parse error: ${error.message}` 
      }
    };
    sendResponse(errorResponse);
  }
});

// Handle process termination
process.on('SIGINT', () => {
  console.error('MCP Demo Server shutting down...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.error('MCP Demo Server terminating...');
  process.exit(0);
});

// Server startup message (to stderr to avoid interfering with JSON-RPC)
console.error('MCP Demo Server started. Listening for JSON-RPC requests on stdin...');
console.error(`Available tools: ${server.tools.map(t => t.name).join(', ')}`);