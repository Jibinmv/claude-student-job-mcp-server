// ============================================================================
// Comprehensive Integration and Verification Test Suite
// Tests the Single Unified MCP Server, its 2 tools, and both backend APIs
// ============================================================================

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createUnifiedMcpServer } from '../server.js';
import { studentService } from '../services/studentService.js';
import { jobService } from '../services/jobService.js';
import { config } from '../config.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ [PASS] ${message}`);
    passed++;
  } else {
    console.error(`  ❌ [FAIL] ${message}`);
    failed++;
  }
}

async function runTests() {
  console.log('\n=============================================================');
  console.log('   UNIFIED MCP SERVER - COMPREHENSIVE INTEGRATION TEST SUITE   ');
  console.log('=============================================================\n');

  // --------------------------------------------------------------------------
  // 1. BACKEND CONNECTIVITY & PRE-CHECK
  // --------------------------------------------------------------------------
  console.log('--- 1. Testing Backend APIs Pre-flight Connectivity ---');
  const studentHealth = await studentService.checkHealth();
  assert(
    studentHealth.available,
    `Student Data API is online and healthy at ${config.studentApi.baseUrl}`
  );

  const jobHealth = await jobService.checkHealth();
  assert(
    jobHealth.available,
    `Job Portal Backend API is online and healthy at ${config.jobApi.baseUrl}`
  );

  // --------------------------------------------------------------------------
  // 2. MCP SERVER INITIALIZATION & TOOL REGISTRATION
  // --------------------------------------------------------------------------
  console.log('\n--- 2. Testing MCP Server Registration & Tool Enumeration ---');
  const server = createUnifiedMcpServer();
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  const client = new Client(
    { name: 'test-client', version: '1.0.0' },
    { capabilities: {} }
  );

  await Promise.all([
    server.connect(serverTransport),
    client.connect(clientTransport),
  ]);

  const toolsResponse = await client.listTools();
  const toolNames = toolsResponse.tools.map((t) => t.name);

  assert(
    toolsResponse.tools.length === 2,
    `MCP Server exposes exactly 2 tools (actual count: ${toolsResponse.tools.length})`
  );
  assert(
    toolNames.includes('student_data_tool'),
    'Tool 1: "student_data_tool" is registered on MCP Server'
  );
  assert(
    toolNames.includes('company_job_listings_tool'),
    'Tool 2: "company_job_listings_tool" is registered on MCP Server'
  );

  // --------------------------------------------------------------------------
  // 3. TOOL 1: STUDENT DATA TOOL - INDEPENDENT TESTS
  // --------------------------------------------------------------------------
  console.log('\n--- 3. Testing Tool 1: Student Data Tool ---');

  // Test 3.1: Retrieve all 100 student records
  const allStudentsCall = await client.callTool({
    name: 'student_data_tool',
    arguments: { limit: 100 },
  });

  assert(!allStudentsCall.isError, 'student_data_tool executed without protocol error');
  const studentResult = JSON.parse(allStudentsCall.content[0].text);
  assert(
    studentResult.source === 'Student Data API',
    'student_data_tool identifies source as "Student Data API"'
  );
  assert(
    studentResult.totalReturned === 100,
    `student_data_tool retrieved all 100 student records (count: ${studentResult.totalReturned})`
  );

  // Test 3.2: Verify complete student record structure (details, skills, categories, subtopics)
  const firstStudent = studentResult.students[0];
  const hasStudentFields =
    Boolean(firstStudent.id) &&
    Boolean(firstStudent.fullName) &&
    Boolean(firstStudent.email) &&
    Boolean(firstStudent.mobile) &&
    Array.isArray(firstStudent.skills) &&
    firstStudent.skills.length > 0;
  assert(
    hasStudentFields,
    'Student record contains ID, fullName, email, mobile, and skills array'
  );

  const firstSkill = firstStudent.skills[0];
  const hasSkillTaxonomy =
    Boolean(firstSkill.category) &&
    Boolean(firstSkill.name) &&
    Array.isArray(firstSkill.subtopics) &&
    firstSkill.subtopics.length > 0;
  assert(
    hasSkillTaxonomy,
    `Student skill taxonomy verified (Category: "${firstSkill.category}", Skill: "${firstSkill.name}", Subtopics: [${firstSkill.subtopics.join(', ')}])`
  );

  // Test 3.3: Retrieve individual student by ID
  const singleStudentCall = await client.callTool({
    name: 'student_data_tool',
    arguments: { studentId: 'STU001' },
  });
  const singleStudentResult = JSON.parse(singleStudentCall.content[0].text);
  assert(
    singleStudentResult.student?.id === 'STU001',
    'student_data_tool retrieves specific student by ID ("STU001")'
  );

  // Test 3.4: Filter students by Category
  const pythonStudentsCall = await client.callTool({
    name: 'student_data_tool',
    arguments: { category: 'Python', limit: 10 },
  });
  const pythonStudentsResult = JSON.parse(pythonStudentsCall.content[0].text);
  const allHavePython = pythonStudentsResult.students.every((s) =>
    s.skills.some((sk) => sk.category.toLowerCase().includes('python'))
  );
  assert(
    pythonStudentsResult.students.length > 0 && allHavePython,
    `student_data_tool successfully filtered students by category "Python" (${pythonStudentsResult.students.length} returned)`
  );

  // --------------------------------------------------------------------------
  // 4. TOOL 2: COMPANY JOB LISTINGS TOOL - INDEPENDENT TESTS
  // --------------------------------------------------------------------------
  console.log('\n--- 4. Testing Tool 2: Company Job Listings Tool ---');

  // Test 4.1: Retrieve all 100 job listings
  const allJobsCall = await client.callTool({
    name: 'company_job_listings_tool',
    arguments: { limit: 100 },
  });

  assert(!allJobsCall.isError, 'company_job_listings_tool executed without protocol error');
  const jobResult = JSON.parse(allJobsCall.content[0].text);
  assert(
    jobResult.source === 'Job Portal Backend API',
    'company_job_listings_tool identifies source as "Job Portal Backend API"'
  );
  assert(
    jobResult.totalReturned === 100,
    `company_job_listings_tool retrieved all 100 job listings (count: ${jobResult.totalReturned})`
  );

  // Test 4.2: Verify complete job listing structure (title, company, contact, description, skills)
  const firstJob = jobResult.jobs[0];
  const hasJobFields =
    Boolean(firstJob.jobId) &&
    Boolean(firstJob.jobTitle) &&
    Boolean(firstJob.category) &&
    Boolean(firstJob.jobDescription) &&
    Array.isArray(firstJob.requiredTechnicalSkills) &&
    firstJob.requiredTechnicalSkills.length > 0;
  assert(
    hasJobFields,
    'Job listing contains jobId, jobTitle, category, description, and requiredTechnicalSkills'
  );

  const hasCompanyDetails =
    Boolean(firstJob.company?.name) &&
    Boolean(firstJob.company?.email) &&
    Boolean(firstJob.company?.website) &&
    Boolean(firstJob.company?.contact?.phone) &&
    Boolean(firstJob.company?.contact?.city);
  assert(
    hasCompanyDetails,
    `Company details and contact information verified (Company: "${firstJob.company.name}", Contact: ${firstJob.company.contact.city}, ${firstJob.company.contact.phone})`
  );

  // Test 4.3: Retrieve individual job by ID
  const singleJobCall = await client.callTool({
    name: 'company_job_listings_tool',
    arguments: { jobId: 'JOB-001' },
  });
  const singleJobResult = JSON.parse(singleJobCall.content[0].text);
  assert(
    singleJobResult.job?.jobId === 'JOB-001',
    'company_job_listings_tool retrieves specific job by ID ("JOB-001")'
  );

  // Test 4.4: Filter jobs by Category
  const mernJobsCall = await client.callTool({
    name: 'company_job_listings_tool',
    arguments: { category: 'MERN Stack' },
  });
  const mernJobsResult = JSON.parse(mernJobsCall.content[0].text);
  const allMern = mernJobsResult.jobs.every((j) => j.category === 'MERN Stack');
  assert(
    mernJobsResult.jobs.length > 0 && allMern,
    `company_job_listings_tool successfully filtered jobs by category "MERN Stack" (${mernJobsResult.jobs.length} vacancies)`
  );

  // Test 4.5: Filter jobs by Company Name
  const companyJobsCall = await client.callTool({
    name: 'company_job_listings_tool',
    arguments: { company: 'Nexus Cloud Systems' },
  });
  const companyJobsResult = JSON.parse(companyJobsCall.content[0].text);
  assert(
    companyJobsResult.jobs.length > 0 &&
      companyJobsResult.jobs.every((j) => j.company.name === 'Nexus Cloud Systems'),
    `company_job_listings_tool filtered vacancies for company "Nexus Cloud Systems" (${companyJobsResult.jobs.length} jobs)`
  );

  // --------------------------------------------------------------------------
  // 5. DATA SEPARATION & INDEPENDENCE VERIFICATION
  // --------------------------------------------------------------------------
  console.log('\n--- 5. Testing Data Isolation & Non-Interference ---');
  // Verify Student Tool does NOT leak job data
  assert(
    !('jobs' in studentResult) && Array.isArray(studentResult.students),
    'Student Data Tool exclusively returns student data with no job records'
  );

  // Verify Job Listings Tool does NOT leak student data
  assert(
    !('students' in jobResult) && Array.isArray(jobResult.jobs),
    'Company Job Listings Tool exclusively returns job data with no student records'
  );

  // --------------------------------------------------------------------------
  // 6. ERROR HANDLING VERIFICATION
  // --------------------------------------------------------------------------
  console.log('\n--- 6. Testing Error Handling ---');
  // Student Tool with non-existent student ID
  const missingStudentCall = await client.callTool({
    name: 'student_data_tool',
    arguments: { studentId: 'STU-DOES-NOT-EXIST' },
  });
  assert(
    missingStudentCall.isError === true,
    'student_data_tool gracefully returns formatted error for invalid student ID'
  );

  // Job Tool with non-existent job ID
  const missingJobCall = await client.callTool({
    name: 'company_job_listings_tool',
    arguments: { jobId: 'JOB-99999' },
  });
  assert(
    missingJobCall.isError === true,
    'company_job_listings_tool gracefully returns formatted error for invalid job ID'
  );

  // Clean up
  await client.close();
  await server.close();

  console.log('\n=============================================================');
  console.log(`   TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('=============================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal error during test run:', err);
  process.exit(1);
});
