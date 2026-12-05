// ============================================================================
// Configuration for Unified MCP Server
// Centralized endpoints and connection parameters for both backend APIs
// ============================================================================

export const config = {
  studentApi: {
    baseUrl: process.env.STUDENT_API_URL || 'http://localhost:5000/api',
    timeoutMs: Number(process.env.STUDENT_API_TIMEOUT_MS) || 10000,
  },
  jobApi: {
    baseUrl: process.env.JOB_API_URL || 'http://localhost:3000/api',
    timeoutMs: Number(process.env.JOB_API_TIMEOUT_MS) || 10000,
  },
  server: {
    name: 'unified-student-job-mcp-server',
    version: '1.0.0',
  },
};
