// ============================================================================
// Single Centralized MCP (Model Context Protocol) Server
// Integrates Student Data API (Port 5000) and Job Portal Backend API (Port 3000)
// Exposes exactly two independent tools:
//   1. Student Data Tool (student_data_tool)
//   2. Company Job Listings Tool (company_job_listings_tool)
// ============================================================================

import { fileURLToPath } from 'url';
import path from 'path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { config } from './config.js';
import { registerStudentTool } from './tools/studentTool.js';
import { registerJobTool } from './tools/jobTool.js';
import { studentService } from './services/studentService.js';
import { jobService } from './services/jobService.js';

export function createUnifiedMcpServer() {
  const server = new McpServer({
    name: config.server.name,
    version: config.server.version,
  });

  // Register exactly two independent tools
  registerStudentTool(server);
  registerJobTool(server);

  return server;
}

export async function startServer() {
  // Check backend server availability on startup
  const [studentHealth, jobHealth] = await Promise.all([
    studentService.checkHealth(),
    jobService.checkHealth(),
  ]);

  console.error('====================================================');
  console.error('  UNIFIED STUDENT & JOB LISTINGS MCP SERVER');
  console.error('====================================================');
  console.error(`  MCP Server Name : ${config.server.name}`);
  console.error(`  Version         : ${config.server.version}`);
  console.error(`  Transport       : stdio (Standard Input / Output)`);
  console.error('----------------------------------------------------');
  console.error(
    `  Student Data API (Port 5000) : [${studentHealth.available ? 'CONNECTED' : 'DISCONNECTED'}] ${config.studentApi.baseUrl}`
  );
  if (!studentHealth.available) {
    console.error(`    ⚠️ Warning: Student Data API is not reachable: ${studentHealth.error}`);
  }

  console.error(
    `  Job Portal API   (Port 3000) : [${jobHealth.available ? 'CONNECTED' : 'DISCONNECTED'}] ${config.jobApi.baseUrl}`
  );
  if (!jobHealth.available) {
    console.error(`    ⚠️ Warning: Job Portal API is not reachable: ${jobHealth.error}`);
  }

  console.error('----------------------------------------------------');
  console.error('  Registered Tools (Exactly 2 Independent Tools):');
  console.error('    1. student_data_tool          -> Student Data API');
  console.error('    2. company_job_listings_tool  -> Job Portal Backend API');
  console.error('====================================================\n');

  const server = createUnifiedMcpServer();
  const transport = new StdioServerTransport();

  await server.connect(transport);
  console.error('Unified MCP Server is running and listening on stdio transport.');
}

// Start if executed directly as entrypoint
const currentFilePath = fileURLToPath(import.meta.url);
const entryFilePath = process.argv[1] ? path.resolve(process.argv[1]) : '';

if (entryFilePath && path.normalize(currentFilePath).toLowerCase() === path.normalize(entryFilePath).toLowerCase()) {
  startServer().catch((err) => {
    console.error('Fatal error starting Unified MCP Server:', err);
    process.exit(1);
  });
}
