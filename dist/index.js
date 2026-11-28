"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const zod_1 = require("zod");
const dotenv_1 = __importDefault(require("dotenv"));
const sdk_wrapper_1 = require("./sdk-wrapper");
dotenv_1.default.config();
const server = new mcp_js_1.McpServer({
    name: "cosmos-cloud-mcp",
    version: "1.0.0",
    description: "MCP server for self-hosted Cosmos-Server with SDK",
});
function authErrorMsg(err) {
    return { content: [{ type: "text", text: `Auth/SDK error: ${err}` }] };
}
server.resource("cosmos-status", "cosmos://status", async () => {
    try {
        const data = await (0, sdk_wrapper_1.cosmosRequest)("/status");
        return { contents: [{ uri: "cosmos://status", mimeType: "application/json", text: JSON.stringify(data) }] };
    }
    catch (e) {
        return { contents: [{ uri: "cosmos://status", mimeType: "text/plain", text: `Error: ${e}` }] };
    }
});
server.tool("get_service_status", { serviceName: zod_1.z.string() }, async ({ serviceName }) => {
    try {
        const data = await (0, sdk_wrapper_1.cosmosRequest)(`/services/${serviceName}/status`);
        return { content: [{ type: "text", text: JSON.stringify(data) }] };
    }
    catch (e) {
        return authErrorMsg(e);
    }
});
server.tool("get_logs", { serviceName: zod_1.z.string(), lines: zod_1.z.number().optional() }, async ({ serviceName, lines = 50 }) => {
    try {
        const data = await (0, sdk_wrapper_1.cosmosRequest)(`/services/${serviceName}/logs?lines=${lines}`);
        return { content: [{ type: "text", text: JSON.stringify(data) }] };
    }
    catch (e) {
        return authErrorMsg(e);
    }
});
server.tool("deploy_app", { appName: zod_1.z.string(), image: zod_1.z.string() }, async ({ appName, image }) => {
    try {
        const data = await (0, sdk_wrapper_1.cosmosRequest)("/deploy", { method: "POST", body: { app: appName, image } });
        return { content: [{ type: "text", text: JSON.stringify(data) }] };
    }
    catch (e) {
        return authErrorMsg(e);
    }
});
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.error("Cosmos Cloud MCP server (with SDK) running (stdio)");
}
main();
