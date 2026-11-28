import { spawn } from 'child_process';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.test', override: true });

console.log("Starting test against mock endpoint (localhost:9999)...");
console.log("COSMOS_URL:", process.env.COSMOS_URL || "https://cosmos.ahente.pro");
