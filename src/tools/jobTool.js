// ============================================================================
// Tool 2: Company Job Listings Tool
// Independent tool for retrieving job vacancy records from Job Portal Backend API
// ============================================================================

import { z } from 'zod';
import { jobService } from '../services/jobService.js';

export const jobToolDefinition = {
  name: 'company_job_listings_tool',
  description:
    'Tool 2: Company Job Listings Tool. Connects to the Job Portal Backend API (Port 3000) to retrieve ' +
    'job vacancies from various companies. Accesses job titles, company details, contact information, ' +
    'job descriptions, required technical skills, and skill taxonomies. ' +
    'Can retrieve all 100 job vacancies at once or filter by jobId, tech category, company name, job type, or search keyword.',
  parameters: {
    jobId: z
      .string()
      .optional()
      .describe('Optional ID of a specific job vacancy to retrieve (e.g., "JOB-001", "JOB-050", "JOB-100").'),
    category: z
      .string()
      .optional()
      .describe(
        'Optional technology category filter (e.g., "Python", "Java", "JavaScript", "MERN Stack", "Mobile Development", "AI/ML", "Cybersecurity", "Cloud and DevOps").'
      ),
    company: z
      .string()
      .optional()
      .describe('Optional company name filter (e.g., "Nexus Cloud Systems", "Quantum AI Labs", "CyberShield Security").'),
    jobType: z
      .string()
      .optional()
      .describe('Optional employment type filter (e.g., "Full-time", "Part-time", "Remote", "Internship", "Contract").'),
    search: z
      .string()
      .optional()
      .describe('Optional search query across job titles, descriptions, companies, and technical skills.'),
    limit: z
      .number()
      .optional()
      .default(100)
      .describe('Maximum number of job listings to return (defaults to 100 to access all vacancies).'),
    page: z
      .number()
      .optional()
      .default(1)
      .describe('Page number for paginated retrieval (defaults to 1).'),
  },
};

/**
 * Register Company Job Listings Tool with the MCP server
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 */
export function registerJobTool(server) {
  server.tool(
    jobToolDefinition.name,
    jobToolDefinition.description,
    jobToolDefinition.parameters,
    async (args) => {
      try {
        const result = await jobService.getJobListings(args);

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (err) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: false,
                  tool: 'company_job_listings_tool',
                  error: err.message,
                  timestamp: new Date().toISOString(),
                },
                null,
                2
              ),
            },
          ],
        };
      }
    }
  );
}
