import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import dotenv from "dotenv";
import { cosmosRequest } from "./sdk-wrapper";

dotenv.config();

const server = new McpServer({
  name: "cosmos-cloud-mcp",
  version: "1.0.0",
  description: "MCP server for self-hosted Cosmos-Server with SDK",
});

function authErrorMsg(err: unknown) {
  return { content: [{ type: "text" as const, text: `Auth/SDK error: ${err}` }] };
}

server.resource("cosmos-status", "cosmos://status" as any, async () => {
  try {
    const data = await cosmosRequest("/status");
    return { contents: [{ uri: "cosmos://status", mimeType: "application/json", text: JSON.stringify(data) }] };
  } catch (e) { return { contents: [{ uri: "cosmos://status", mimeType: "text/plain", text: `Error: ${e}` }] } as any; }
});

server.tool("get_service_status", { serviceName: z.string() }, async ({ serviceName }) => {
  try {
    const data = await cosmosRequest(`/services/${serviceName}/status`);
    return { content: [{ type: "text" as const, text: JSON.stringify(data) }] };
  } catch (e) { return authErrorMsg(e); }
});

server.tool("get_logs", { serviceName: z.string(), lines: z.number().optional() }, async ({ serviceName, lines = 50 }) => {
  try {
    const data = await cosmosRequest(`/services/${serviceName}/logs?lines=${lines}`);
    return { content: [{ type: "text" as const, text: JSON.stringify(data) }] };
  } catch (e) { return authErrorMsg(e); }
});

server.tool("deploy_app", { appName: z.string(), image: z.string() }, async ({ appName, image }) => {
  try {
    const data = await cosmosRequest("/deploy", { method: "POST", body: { app: appName, image } });
    return { content: [{ type: "text" as const, text: JSON.stringify(data) }] };
  } catch (e) { return authErrorMsg(e); }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Cosmos Cloud MCP server (with SDK) running (stdio)");
}

main();
