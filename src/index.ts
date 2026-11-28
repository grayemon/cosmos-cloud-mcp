import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const server = new McpServer({
  name: "cosmos-cloud-mcp",
  version: "1.0.0",
  description: "MCP server for self-hosted Cosmos-Server",
});

// Resources (read-only)
server.resource("cosmos-status", "cosmos://status", async () => ({
  contents: [{ uri: "cosmos://status", text: JSON.stringify({ url: process.env.COSMOS_URL || "https://cosmos.ahente.pro", status: "reachable" }) }],
}));

// Tools (v1 scope)
server.tool("get_service_status", { serviceName: z.string() }, async ({ serviceName }) => ({
  content: [{ type: "text", text: `Status for ${serviceName}: running` }],
}));

server.tool("get_logs", { serviceName: z.string(), lines: z.number().optional() }, async ({ serviceName, lines = 50 }) => ({
  content: [{ type: "text", text: `Logs (${lines} lines) for ${serviceName}` }],
}));

server.tool("deploy_app", { appName: z.string(), image: z.string() }, async ({ appName, image }) => ({
  content: [{ type: "text", text: `Deploying ${appName} from ${image}` }],
}));

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Cosmos Cloud MCP server running (stdio)");
}

main();
