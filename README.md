# VS Code MCP Demo Extension

A demonstration VS Code extension that shows how to create and manage Model Context Protocol (MCP) servers for AI/Copilot integration.

## Overview

This project demonstrates the concept of MCP (Model Context Protocol) integration with VS Code extensions. Since the official MCP API for VS Code is still in development, this demo creates a standalone MCP server that implements the protocol and shows how it would integrate with AI systems.

## Features

This extension provides several simple MCP tools:

- **hello-world**: Returns a greeting message (optionally with a custom name)
- **get-time**: Returns the current date and time  
- **echo-message**: Echoes back any message you provide
- **get-extension-info**: Returns information about this demo extension

## Architecture

The project includes:

1. **VS Code Extension** (`src/extension.ts`): Manages the MCP server lifecycle
2. **Standalone MCP Server** (`mcp-server.js`): Implements JSON-RPC 2.0 protocol with demo tools
3. **Test Script** (`test-mcp-server.js`): Demonstrates MCP protocol communication

## Installation & Usage

### Development Setup

1. **Prerequisites**:
   - VS Code 1.85.0 or newer
   - Node.js and npm

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Compile the extension**:
   ```bash
   npm run compile
   ```

4. **Test the extension**:
   - Press `F5` in VS Code to launch the Extension Development Host
   - The extension will be automatically loaded

### Using the Extension

1. **Activate the extension**: You'll see "VS Code MCP Demo Extension activated!"

2. **Start the MCP server**: 
   - Use Command Palette (`Cmd+Shift+P`)
   - Run "Start MCP Demo Server" command

3. **Test the functionality**:
   - Use "Test Hello World Tool" command to see a demo response
   - Use "Stop MCP Demo Server" to shutdown the server

### Testing the MCP Server Directly

You can test the standalone MCP server without the extension:

```bash
# Run the test script
node test-mcp-server.js

# Or interact with the server directly
node mcp-server.js
```

The test script will demonstrate all available tools and show JSON-RPC communication.

## MCP Protocol Implementation

The server implements MCP v2024-11-05 with these endpoints:

- `initialize`: Server initialization and capability negotiation
- `tools/list`: Returns available tools
- `tools/call`: Executes a specific tool with parameters

### Example Tool Call

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "hello-world",
    "arguments": { "name": "Developer" }
  }
}
```

Response:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "content": [{
      "type": "text",
      "text": "Hello, Developer! This is a response from the MCP demo server."
    }]
  }
}
```

## Future Integration

When VS Code's official MCP API becomes available, this extension can be updated to:

1. Register with VS Code's MCP system using `vscode.lm.registerMcpServerDefinitionProvider()`
2. Enable automatic discovery by AI/Copilot chat
3. Provide seamless tool integration in conversations

## Development Commands

```bash
npm run compile      # Compile TypeScript
npm run watch        # Watch for changes and recompile
npm run lint         # Run ESLint
```

## Technical Notes

- Uses STDIO transport for MCP communication
- Implements JSON-RPC 2.0 protocol
- Compatible with MCP specification v2024-11-05
- Designed for easy integration with AI systems

## License

MIT License - see LICENSE file for details.