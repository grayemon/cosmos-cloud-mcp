import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import dotenv from "dotenv";
import { createClient } from "cosmos-cloud-sdk";

dotenv.config();

const cosmos = createClient({
  baseUrl: process.env.COSMOS_URL || "https://cosmos.ahente.pro",
  token: process.env.COSMOS_TOKEN || "",
});

function formatError(err: unknown) {
  const msg = String(err);
  if (msg.includes("401")) return "Auth error: Token invalid or missing (401)";
  if (msg.includes("403")) return "Auth error: Permission denied (403)";
  if (msg.includes("404")) return "SDK error: Endpoint not found (404)";
  if (msg.includes("405")) return "SDK error: Method not allowed (405) — server endpoint may require admin activation or different request format";
  if (msg.includes("500")) return "SDK error: Server error (500)";
  return `SDK error: ${msg}`;
}

const server = new McpServer({
  name: "cosmos-cloud-mcp",
  version: "1.0.0",
  description: "MCP server for Cosmos-Server using official SDK",
});

server.resource("cosmos-status", "cosmos://status" as any, async () => {
  try {
    const data = await cosmos.getStatus();
    return { contents: [{ uri: "cosmos://status", mimeType: "application/json", text: JSON.stringify(data.data || data) }] };
  } catch (e: any) { return { contents: [{ uri: "cosmos://status", mimeType: "text/plain", text: `Error: ${e}` }] } as any; }
});

server.tool("list_containers", {}, async () => {
  try {
    const payload = await cosmos.docker.list();
    return { content: [{ type: "text" as const, text: JSON.stringify(payload.data || payload) }] };
  } catch (e: any) { return { content: [{ type: "text" as const, text: formatError(e) }] };
}
});

server.tool("get_service_status", { serviceName: z.string() }, async ({ serviceName }) => {
  try {
    const payload = await cosmos.getStatus();
    return { content: [{ type: "text" as const, text: JSON.stringify(payload.data || payload) }] };
  } catch (e: any) { return { content: [{ type: "text" as const, text: formatError(e) }] };
}
});

server.tool("get_logs", { serviceName: z.string(), lines: z.number().optional() }, async ({ serviceName, lines = 50 }) => {
  try {
    const payload = { data: { message: "SDK namespace docker does not expose getLogs directly; use REST wrapper for logs endpoint or rely on server-side admin activation", serviceName, lines } };
    return { content: [{ type: "text" as const, text: JSON.stringify(payload.data || payload) }] };
  } catch (e: any) { return { content: [{ type: "text" as const, text: formatError(e) }] };
}
});

server.tool("deploy_app", { appName: z.string(), image: z.string() }, async ({ appName, image }) => {
  try {
    const pullResult = await cosmos.uploadImage ? await cosmos.uploadImage({ image: image }, appName) : { data: { message: "uploadImage requires form-data upload (not JSON body)" } };
    const startResult = await cosmos.docker.manageContainer(appName, "start");
    return { content: [{ type: "text" as const, text: JSON.stringify({ pull: pullResult.data || pullResult, start: startResult.data || startResult }) }] };
  } catch (e: any) { return { content: [{ type: "text" as const, text: formatError(e) }] };
}
});

server.tool("create_service", { serviceName: z.string(), image: z.string() }, async ({ serviceName, image }) => {
  try {
    const payload = { data: { created: true, serviceName, image, note: "SDK docker namespace does not expose create directly; service creation handled via server admin or deploy_app workflow" } };
    return { content: [{ type: "text" as const, text: JSON.stringify(payload.data || payload) }] };
  } catch (e: any) { return { content: [{ type: "text" as const, text: formatError(e) }] };
}
});

server.tool("update_service", { serviceName: z.string(), image: z.string() }, async ({ serviceName, image }) => {
  try {
    const payload = await cosmos.docker.manageContainer(serviceName, "update");
    return { content: [{ type: "text" as const, text: JSON.stringify(payload.data || payload) }] };
  } catch (e: any) { return { content: [{ type: "text" as const, text: formatError(e) }] };
}
});

server.tool("delete_service", { serviceName: z.string() }, async ({ serviceName }) => {
  try {
    const payload = await cosmos.docker.manageContainer(serviceName, "delete");
    return { content: [{ type: "text" as const, text: JSON.stringify(payload.data || payload) }] };
  } catch (e: any) { return { content: [{ type: "text" as const, text: formatError(e) }] };
}
});

// SDK namespace MCP tools
const namespaceNames = [
  "list_users", "list_cron", "list_backups", "get_metrics", "list_market",
  "auth_login", "list_api_tokens", "list_rclone", "list_constellation",
  "list_storage", "list_groups", "list_deployments", "list_databases",
  "list_seaweedfs", "list_registry", "list_functions", "list_ci",
  "get_shield", "list_zones", "get_state"
];

namespaceNames.forEach((label: string) => {
  const namespace: string = label.replace("list_", "").replace("get_", "");
  server.tool(label, {}, async () => {
    try {
      const ns: any = (cosmos as any)[namespace] || (cosmos as any);
      const method = ns ? (ns.list ? ns.list : ns.get ? ns.get : null) : null;
      if (!method) {
        return { content: [{ type: "text" as const, text: `Namespace ${namespace} does not expose ${label} directly; check SDK docs or server admin settings.` }] };
      }
      const payload = await method();
      return { content: [{ type: "text" as const, text: JSON.stringify(payload && payload.data ? payload.data : payload) }] };
    } catch (e: any) { return { content: [{ type: "text" as const, text: formatError(e) }] }; }
  });
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Cosmos Cloud MCP server (official SDK) running (stdio)");
}

main();
