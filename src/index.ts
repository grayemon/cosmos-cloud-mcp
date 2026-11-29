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

function formatCosmosError(err: unknown) {
  const msg = String(err);
  let text = `Auth/SDK error: ${msg}`;
  if (msg.includes('401')) text = 'Auth/SDK error: Token invalid or missing (401)';
  if (msg.includes('403')) text = 'Auth/SDK error: Permission denied for this action (403)';
  if (msg.includes('404')) text = 'SDK error: Endpoint not available — check Cosmos-Server version or path (404)';
  if (msg.includes('500')) text = 'SDK error: Server error (500) — service may not exist or endpoint requires admin permissions';
  return { content: [{ type: "text" as const, text }] };
}

server.resource("cosmos-status", "cosmos://status" as any, async () => {
  try {
    const data = await cosmosRequest("/cosmos/api/status");
    return { contents: [{ uri: "cosmos://status", mimeType: "application/json", text: JSON.stringify(data.data || data) }] };
  } catch (e) { return { contents: [{ uri: "cosmos://status", mimeType: "text/plain", text: `Error: ${e}` }] } as any; }
});

server.tool("list_containers", {}, async () => {
  try {
    const payload = await cosmosRequest("/cosmos/api/servapps");
    return { content: [{ type: "text" as const, text: JSON.stringify(payload.data || payload) }] };
  } catch (e) { return formatCosmosError(e); }
});

server.tool("get_service_status", { serviceName: z.string() }, async ({ serviceName }) => {
  try {
    const payload = await cosmosRequest(`/cosmos/api/servapps/${serviceName}`);
    return { content: [{ type: "text" as const, text: JSON.stringify(payload.data || payload) }] };
  } catch (e) { return formatCosmosError(e); }
});

server.tool("get_logs", { serviceName: z.string(), lines: z.number().optional() }, async ({ serviceName, lines = 50 }) => {
  try {
    const payload = await cosmosRequest(`/cosmos/api/servapps/${serviceName}/logs?tail=${lines}`);
    return { content: [{ type: "text" as const, text: JSON.stringify(payload.data || payload) }] };
  } catch (e) { return formatCosmosError(e); }
});

server.tool("create_service", { serviceName: z.string(), image: z.string() }, async ({ serviceName, image }) => {
  try {
    const payload = await cosmosRequest("/cosmos/api/servapps", { method: "POST", body: { serviceName, image } });
    const text = (payload && payload.data) ? JSON.stringify(payload.data) : ((payload && payload.status) ? JSON.stringify(payload) : JSON.stringify({ created: true, serviceName, image, note: 'Server returned empty or unformatted response' }));
    return { content: [{ type: "text" as const, text }] };
  } catch (e) { return formatCosmosError(e); }
});

server.tool("update_service", { serviceName: z.string(), image: z.string() }, async ({ serviceName, image }) => {
  try {
    const payload = await cosmosRequest(`/cosmos/api/servapps/${serviceName}/manage/update`, { method: "POST", body: { image } });
    return { content: [{ type: "text" as const, text: JSON.stringify(payload.data || payload) }] };
  } catch (e) { return formatCosmosError(e); }
});

server.tool("delete_service", { serviceName: z.string() }, async ({ serviceName }) => {
  try {
    const payload = await cosmosRequest(`/cosmos/api/servapps/${serviceName}`, { method: "DELETE" });
    const text = (payload && payload.data) ? JSON.stringify(payload.data) : ((payload && payload.status) ? JSON.stringify(payload) : JSON.stringify({ deleted: true, serviceName, note: 'Server returned empty or unformatted response' }));
    return { content: [{ type: "text" as const, text }] };
  } catch (e) { return formatCosmosError(e); }
});

server.tool("deploy_app", { appName: z.string(), image: z.string() }, async ({ appName, image }) => {
  try {
    // Step 1: Pull image (deploy initiation)
    const pullResult = await cosmosRequest("/cosmos/api/images/pull", { method: "POST", body: { image } });
    // Step 2: Start service/app
    const startResult = await cosmosRequest(`/cosmos/api/servapps/${appName}/manage/start`, { method: "POST", body: { image } });
    return { content: [{ type: "text" as const, text: JSON.stringify({ pull: pullResult.data || pullResult, start: startResult.data || startResult }) }] };
  } catch (e) { return formatCosmosError(e); }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Cosmos Cloud MCP server (with SDK) running (stdio)");
}

main();
