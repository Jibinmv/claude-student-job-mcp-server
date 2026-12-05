// ============================================================================
// Stdio Transport Subprocess Test
// Simulates the exact behavior of Claude Desktop spawning the MCP Server
// ============================================================================

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

async function runStdioTest() {
  console.log('\n=============================================================');
  console.log('   SIMULATING CLAUDE DESKTOP STDIO SUBPROCESS SPAWN');
  console.log('=============================================================\n');

  console.log('Spawning process: "C:\\Program Files\\nodejs\\node.exe"');
  console.log('Args: ["C:\\mcp server\\unified-mcp-server\\src\\server.js"]\n');

  const transport = new StdioClientTransport({
    command: 'C:\\Program Files\\nodejs\\node.exe',
    args: ['C:\\mcp server\\unified-mcp-server\\src\\server.js'],
    env: {
      ...process.env,
      STUDENT_API_URL: 'http://localhost:5000/api',
      JOB_API_URL: 'http://localhost:3000/api',
    },
  });

  const client = new Client(
    { name: 'claude-desktop-simulator', version: '4.29.0' },
    { capabilities: {} }
  );

  console.log('1. Connecting to MCP Server via stdio...');
  await client.connect(transport);
  console.log('   ✅ Successfully connected via stdio!\n');

  console.log('2. Requesting tools list from MCP Server...');
  const toolsResponse = await client.listTools();
  console.log(`   ✅ Tools found (${toolsResponse.tools.length}):`);
  toolsResponse.tools.forEach((tool, idx) => {
    console.log(`      ${idx + 1}. ${tool.name}: ${tool.description.slice(0, 80)}...`);
  });

  console.log('\n3. Testing Student Data Tool: Fetching student records...');
  const studentResult = await client.callTool({
    name: 'student_data_tool',
    arguments: { limit: 5 },
  });
  const studentData = JSON.parse(studentResult.content[0].text);
  console.log(`   ✅ Retrieved ${studentData.totalReturned} student records.`);
  console.log(`   Sample Student: ${studentData.students[0].fullName} (${studentData.students[0].id})`);
  console.log(`   Skills: ${studentData.students[0].skills.map(s => s.name).join(', ')}`);

  console.log('\n4. Testing Company Job Listings Tool: Fetching job vacancies...');
  const jobResult = await client.callTool({
    name: 'company_job_listings_tool',
    arguments: { limit: 5 },
  });
  const jobData = JSON.parse(jobResult.content[0].text);
  console.log(`   ✅ Retrieved ${jobData.totalReturned} job listings.`);
  console.log(`   Sample Job: "${jobData.jobs[0].jobTitle}" at ${jobData.jobs[0].company.name}`);
  console.log(`   Location: ${jobData.jobs[0].jobLocation} | Category: ${jobData.jobs[0].category}`);

  console.log('\n5. Closing stdio connection...');
  await client.close();
  console.log('   ✅ Subprocess and connection cleanly closed.\n');

  console.log('=============================================================');
  console.log('   ALL CLAUDE DESKTOP SPAWN SIMULATIONS PASSED (100% OK)');
  console.log('=============================================================\n');
}

runStdioTest().catch((err) => {
  console.error('Fatal error in stdio simulation:', err);
  process.exit(1);
});
