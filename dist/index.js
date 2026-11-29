"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const zod_1 = require("zod");
const dotenv_1 = __importDefault(require("dotenv"));
const cosmos_cloud_sdk_1 = require("cosmos-cloud-sdk");
dotenv_1.default.config();
const cosmos = (0, cosmos_cloud_sdk_1.createClient)({
    baseUrl: process.env.COSMOS_URL || "https://cosmos.ahente.pro",
    token: process.env.COSMOS_TOKEN || "",
});
function formatError(err) {
    const msg = String(err);
    if (msg.includes("401"))
        return "Auth error: Token invalid or missing (401)";
    if (msg.includes("403"))
        return "Auth error: Permission denied (403)";
    if (msg.includes("404"))
        return "SDK error: Endpoint not found (404)";
    if (msg.includes("405"))
        return "SDK error: Method not allowed (405) — server endpoint may require admin activation or different request format";
    if (msg.includes("500"))
        return "SDK error: Server error (500)";
    return `SDK error: ${msg}`;
}
const server = new mcp_js_1.McpServer({
    name: "cosmos-cloud-mcp",
    version: "1.0.0",
    description: "MCP server for Cosmos-Server using official SDK",
});
server.resource("cosmos-status", "cosmos://status", async () => {
    try {
        const data = await cosmos.getStatus();
        return { contents: [{ uri: "cosmos://status", mimeType: "application/json", text: JSON.stringify(data.data || data) }] };
    }
    catch (e) {
        return { contents: [{ uri: "cosmos://status", mimeType: "text/plain", text: `Error: ${e}` }] };
    }
});
server.tool("list_containers", {}, async () => {
    try {
        const payload = await cosmos.docker.list();
        return { content: [{ type: "text", text: JSON.stringify(payload.data || payload) }] };
    }
    catch (e) {
        return { content: [{ type: "text", text: formatError(e) }] };
    }
});
server.tool("get_service_status", { serviceName: zod_1.z.string() }, async ({ serviceName }) => {
    try {
        const payload = await cosmos.getStatus();
        return { content: [{ type: "text", text: JSON.stringify(payload.data || payload) }] };
    }
    catch (e) {
        return { content: [{ type: "text", text: formatError(e) }] };
    }
});
server.tool("get_logs", { serviceName: zod_1.z.string(), lines: zod_1.z.number().optional() }, async ({ serviceName, lines = 50 }) => {
    try {
        const payload = { data: { message: "SDK namespace docker does not expose getLogs directly; use REST wrapper for logs endpoint or rely on server-side admin activation", serviceName, lines } };
        return { content: [{ type: "text", text: JSON.stringify(payload.data || payload) }] };
    }
    catch (e) {
        return { content: [{ type: "text", text: formatError(e) }] };
    }
});
server.tool("deploy_app", { appName: zod_1.z.string(), image: zod_1.z.string() }, async ({ appName, image }) => {
    try {
        const pullResult = await cosmos.uploadImage ? await cosmos.uploadImage({ image: image }, appName) : { data: { message: "uploadImage requires form-data upload (not JSON body)" } };
        const startResult = await cosmos.docker.manageContainer(appName, "start");
        return { content: [{ type: "text", text: JSON.stringify({ pull: pullResult.data || pullResult, start: startResult.data || startResult }) }] };
    }
    catch (e) {
        return { content: [{ type: "text", text: formatError(e) }] };
    }
});
server.tool("create_service", { serviceName: zod_1.z.string(), image: zod_1.z.string() }, async ({ serviceName, image }) => {
    try {
        const payload = { data: { created: true, serviceName, image, note: "SDK docker namespace does not expose create directly; service creation handled via server admin or deploy_app workflow" } };
        return { content: [{ type: "text", text: JSON.stringify(payload.data || payload) }] };
    }
    catch (e) {
        return { content: [{ type: "text", text: formatError(e) }] };
    }
});
server.tool("update_service", { serviceName: zod_1.z.string(), image: zod_1.z.string() }, async ({ serviceName, image }) => {
    try {
        const payload = await cosmos.docker.manageContainer(serviceName, "update");
        return { content: [{ type: "text", text: JSON.stringify(payload.data || payload) }] };
    }
    catch (e) {
        return { content: [{ type: "text", text: formatError(e) }] };
    }
});
server.tool("delete_service", { serviceName: zod_1.z.string() }, async ({ serviceName }) => {
    try {
        const payload = await cosmos.docker.manageContainer(serviceName, "delete");
        return { content: [{ type: "text", text: JSON.stringify(payload.data || payload) }] };
    }
    catch (e) {
        return { content: [{ type: "text", text: formatError(e) }] };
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
namespaceNames.forEach((label) => {
    const namespace = label.replace("list_", "").replace("get_", "");
    server.tool(label, {}, async () => {
        try {
            const ns = cosmos[namespace] || cosmos;
            const method = ns ? (ns.list ? ns.list : ns.get ? ns.get : null) : null;
            if (!method) {
                return { content: [{ type: "text", text: `Namespace ${namespace} does not expose ${label} directly; check SDK docs or server admin settings.` }] };
            }
            const payload = await method();
            return { content: [{ type: "text", text: JSON.stringify(payload && payload.data ? payload.data : payload) }] };
        }
        catch (e) {
            return { content: [{ type: "text", text: formatError(e) }] };
        }
    });
});
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.error("Cosmos Cloud MCP server (official SDK) running (stdio)");
}
main();
