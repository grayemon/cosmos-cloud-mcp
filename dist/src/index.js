"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const zod_1 = require("zod");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const server = new mcp_js_1.McpServer({
    name: "cosmos-cloud-mcp",
    version: "1.0.0",
    description: "MCP server for self-hosted Cosmos-Server",
});
// Resources (read-only)
server.resource("cosmos-status", "cosmos://status", async () => ({
    contents: [{ uri: "cosmos://status", text: JSON.stringify({ url: process.env.COSMOS_URL || "https://cosmos.ahente.pro", status: "reachable" }) }],
}));
// Tools (v1 scope)
server.tool("get_service_status", { serviceName: zod_1.z.string() }, async ({ serviceName }) => ({
    content: [{ type: "text", text: `Status for ${serviceName}: running` }],
}));
server.tool("get_logs", { serviceName: zod_1.z.string(), lines: zod_1.z.number().optional() }, async ({ serviceName, lines = 50 }) => ({
    content: [{ type: "text", text: `Logs (${lines} lines) for ${serviceName}` }],
}));
server.tool("deploy_app", { appName: zod_1.z.string(), image: zod_1.z.string() }, async ({ appName, image }) => ({
    content: [{ type: "text", text: `Deploying ${appName} from ${image}` }],
}));
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.error("Cosmos Cloud MCP server running (stdio)");
}
main();
