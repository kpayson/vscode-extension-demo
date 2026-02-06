import * as vscode from 'vscode';
import * as path from 'path';
import { spawn, ChildProcess } from 'child_process';

// MCP Server Manager class
class McpServerManager {
  private serverProcess: ChildProcess | null = null;
  private static instance: McpServerManager;

  private constructor() {}

  public static getInstance(): McpServerManager {
    if (!McpServerManager.instance) {
      McpServerManager.instance = new McpServerManager();
    }
    return McpServerManager.instance;
  }

  public async startServer(context: vscode.ExtensionContext): Promise<boolean> {
    if (this.serverProcess) {
      vscode.window.showWarningMessage('MCP Demo Server is already running');
      return true;
    }

    try {
      // Create the MCP server script
      const serverScript = this.createMcpServerScript();
      
      // Start the MCP server process
      this.serverProcess = spawn('node', ['-e', serverScript], {
        stdio: ['pipe', 'pipe', 'pipe'],
        env: { ...process.env, DEMO_MCP_SERVER: 'true' }
      });

      this.serverProcess.stdout?.on('data', (data) => {
        console.log('MCP Server stdout:', data.toString());
      });

      this.serverProcess.stderr?.on('data', (data) => {
        console.error('MCP Server stderr:', data.toString());
      });

      this.serverProcess.on('close', (code) => {
        console.log(`MCP Server process exited with code ${code}`);
        this.serverProcess = null;
      });

      vscode.window.showInformationMessage('MCP Demo Server started successfully!');
      return true;
    } catch (error) {
      console.error('Failed to start MCP server:', error);
      vscode.window.showErrorMessage(`Failed to start MCP server: ${error}`);
      return false;
    }
  }

  public stopServer(): void {
    if (this.serverProcess) {
      this.serverProcess.kill();
      this.serverProcess = null;
      vscode.window.showInformationMessage('MCP Demo Server stopped');
    } else {
      vscode.window.showWarningMessage('MCP Demo Server is not running');
    }
  }

  public isRunning(): boolean {
    return this.serverProcess !== null;
  }

  private createMcpServerScript(): string {
    return `
      const readline = require('readline');
      
      // MCP Server implementation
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

      // Handle incoming JSON-RPC requests
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
      });

      function sendResponse(response) {
        console.log(JSON.stringify(response));
      }

      function handleToolCall(toolName, args) {
        switch (toolName) {
          case 'hello-world':
            const name = args.name || 'World';
            return \`Hello, \${name}! This is a response from the MCP demo extension.\`;
          case 'get-time':
            return \`Current time: \${new Date().toLocaleString()}\`;
          case 'echo-message':
            return \`Echo: \${args.message || 'No message provided'}\`;
          case 'get-extension-info':
            return {
              name: 'VS Code MCP Demo Extension',
              version: '0.0.1',
              description: 'Demo extension showing MCP endpoint integration',
              availableTools: ['hello-world', 'get-time', 'echo-message', 'get-extension-info'],
              status: 'running'
            };
          default:
            throw new Error(\`Unknown tool: \${toolName}\`);
        }
      }

      rl.on('line', (line) => {
        if (!line.trim()) return;
        
        try {
          const req = JSON.parse(line);
          let response;

          switch (req.method) {
            case 'initialize':
              response = {
                jsonrpc: '2.0',
                id: req.id,
                result: {
                  protocolVersion: '2024-11-05',
                  capabilities: { tools: {} },
                  serverInfo: server
                }
              };
              break;

            case 'tools/list':
              response = {
                jsonrpc: '2.0',
                id: req.id,
                result: { tools: server.tools }
              };
              break;

            case 'tools/call':
              const toolName = req.params.name;
              const args = req.params.arguments || {};
              const result = handleToolCall(toolName, args);
              
              response = {
                jsonrpc: '2.0',
                id: req.id,
                result: {
                  content: [{
                    type: 'text',
                    text: typeof result === 'string' ? result : JSON.stringify(result, null, 2)
                  }]
                }
              };
              break;

            default:
              response = {
                jsonrpc: '2.0',
                id: req.id,
                error: { code: -32601, message: 'Method not found' }
              };
          }

          sendResponse(response);
        } catch (error) {
          const errorResponse = {
            jsonrpc: '2.0',
            id: req?.id || null,
            error: { code: -32700, message: 'Parse error: ' + error.message }
          };
          sendResponse(errorResponse);
        }
      });

      // Send server ready notification
      console.log('MCP Demo Server started. Listening for requests...');
    `;
  }

  public async testHelloWorld(): Promise<void> {
    if (!this.isRunning()) {
      vscode.window.showWarningMessage('MCP Demo Server is not running. Start it first.');
      return;
    }

    try {
      // Simulate a tool call for demonstration
      const testRequest = {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: {
          name: 'hello-world',
          arguments: { name: 'VS Code User' }
        }
      };

      // In a real implementation, this would send the request to the MCP server
      // For demo purposes, we'll just show the expected response
      const mockResponse = "Hello, VS Code User! This is a response from the MCP demo extension.";
      
      vscode.window.showInformationMessage(`MCP Tool Response: ${mockResponse}`);
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to test tool: ${error}`);
    }
  }
}

export function activate(context: vscode.ExtensionContext) {
  console.log('VS Code MCP Demo Extension is now active!');

  const mcpServerManager = McpServerManager.getInstance();

  // Register commands
  const startServerCommand = vscode.commands.registerCommand('vscode-mcp-demo.startMcpServer', async () => {
    await mcpServerManager.startServer(context);
  });

  const stopServerCommand = vscode.commands.registerCommand('vscode-mcp-demo.stopMcpServer', () => {
    mcpServerManager.stopServer();
  });

  const testHelloWorldCommand = vscode.commands.registerCommand('vscode-mcp-demo.testHelloWorld', async () => {
    await mcpServerManager.testHelloWorld();
  });

  context.subscriptions.push(startServerCommand, stopServerCommand, testHelloWorldCommand);

  // Show activation message with instructions
  vscode.window.showInformationMessage(
    'VS Code MCP Demo Extension activated! Use "Start MCP Demo Server" command to begin.',
    'Start Server'
  ).then(selection => {
    if (selection === 'Start Server') {
      vscode.commands.executeCommand('vscode-mcp-demo.startMcpServer');
    }
  });
}

export function deactivate() {
  console.log('VS Code MCP Demo Extension deactivated.');
  const mcpServerManager = McpServerManager.getInstance();
  mcpServerManager.stopServer();
}