#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { runTool, tools } from "./tools.js";

const server = new McpServer({
  name: "kg-services-mcp",
  version: "1.0.0",
});

for (const tool of tools) {
  server.registerTool(
    tool.name,
    {
      title: tool.title,
      description: tool.description,
      inputSchema: tool.inputSchema,
      annotations: {
        readOnlyHint: true,
        openWorldHint: true,
      },
    },
    async (args) => runTool(tool, args as Record<string, unknown>),
  );
}

const transport = new StdioServerTransport();
await server.connect(transport);
