// ============================================================================
// Tool 1: Student Data Tool
// Independent tool for retrieving student information from the Student Data API
// ============================================================================

import { z } from 'zod';
import { studentService } from '../services/studentService.js';

export const studentToolDefinition = {
  name: 'student_data_tool',
  description:
    'Tool 1: Student Data Tool. Connects to the Student Data API (Port 5000) to retrieve ' +
    'student information, personal details, technical skills, skill categories, and subtopics. ' +
    'Can retrieve all 100 student records at once or filter by studentId, skill category, skill name, or search keyword.',
  parameters: {
    studentId: z
      .string()
      .optional()
      .describe('Optional ID of a specific student to retrieve (e.g., "STU001", "STU050", "STU100").'),
    category: z
      .string()
      .optional()
      .describe('Optional skill category to filter students (e.g., "Python", "Java", "Database", "Cybersecurity").'),
    skill: z
      .string()
      .optional()
      .describe('Optional specific technical skill name to filter students (e.g., "Python Programming", "React").'),
    search: z
      .string()
      .optional()
      .describe('Optional search query across student names, emails, skills, and subtopics.'),
    limit: z
      .number()
      .optional()
      .default(100)
      .describe('Maximum number of student records to return (defaults to 100 to access all student records).'),
    page: z
      .number()
      .optional()
      .default(1)
      .describe('Page number for paginated retrieval (defaults to 1).'),
  },
};

/**
 * Register Student Data Tool with the MCP server
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 */
export function registerStudentTool(server) {
  server.tool(
    studentToolDefinition.name,
    studentToolDefinition.description,
    studentToolDefinition.parameters,
    async (args) => {
      try {
        const result = await studentService.getStudentData(args);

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
                  tool: 'student_data_tool',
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
