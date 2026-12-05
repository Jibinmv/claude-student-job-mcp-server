// ============================================================================
// Service: Student Data API Integration
// Handles all HTTP communication with the Student Data Backend (Port 5000)
// ============================================================================

import { config } from '../config.js';

export class StudentService {
  constructor(baseUrl = config.studentApi.baseUrl, timeoutMs = config.studentApi.timeoutMs) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.timeoutMs = timeoutMs;
  }

  /**
   * Helper to perform fetch requests with timeout and error handling
   */
  async #request(endpoint, queryParams = {}) {
    const url = new URL(`${this.baseUrl}${endpoint}`);
    Object.entries(queryParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.append(key, String(value));
      }
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Unified-MCP-Server/1.0.0',
        },
        signal: controller.signal,
      });

      clearTimeout(timer);

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const errorMsg = data?.message || `HTTP ${response.status} ${response.statusText}`;
        const error = new Error(`Student API Error: ${errorMsg}`);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (err) {
      clearTimeout(timer);
      if (err.name === 'AbortError') {
        throw new Error(`Student API connection timed out after ${this.timeoutMs}ms at ${url.toString()}`);
      }
      if (err.cause?.code === 'ECONNREFUSED' || err.message?.includes('fetch failed')) {
        throw new Error(
          `Unable to connect to Student Data API at ${this.baseUrl}. ` +
          `Please verify that the student backend server is running on http://localhost:5000.`
        );
      }
      throw err;
    }
  }

  /**
   * Verify Student Data API health / connectivity
   */
  async checkHealth() {
    try {
      const data = await this.#request('');
      return { available: true, message: data?.message || 'Healthy', raw: data };
    } catch (err) {
      return { available: false, error: err.message };
    }
  }

  /**
   * Retrieve student records (defaults to retrieving all 100 students)
   * Supports filtering by studentId, category, skill, search keyword, and pagination.
   */
  async getStudentData(options = {}) {
    const { studentId, category, skill, search, limit = 100, page = 1 } = options;

    // Fetch individual student if ID is provided
    if (studentId) {
      const res = await this.#request(`/students/${encodeURIComponent(studentId)}`);
      return {
        source: 'Student Data API',
        apiEndpoint: `${this.baseUrl}/students/${studentId}`,
        student: res.data || res,
      };
    }

    // Otherwise fetch list (default limit=100 returns all records)
    const params = { limit, page };
    if (category) params.category = category;
    if (skill) params.skill = skill;
    if (search) params.search = search;

    const res = await this.#request('/students', params);
    const studentsList = Array.isArray(res.data) ? res.data : [];

    return {
      source: 'Student Data API',
      apiEndpoint: `${this.baseUrl}/students`,
      totalReturned: studentsList.length,
      requestedLimit: limit,
      page: Number(page),
      filtersApplied: {
        category: category || null,
        skill: skill || null,
        search: search || null,
      },
      students: studentsList,
    };
  }
}

export const studentService = new StudentService();
