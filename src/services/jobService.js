// ============================================================================
// Service: Company Job Listings API Integration
// Handles all HTTP communication with the Job Portal Backend (Port 3000)
// ============================================================================

import { config } from '../config.js';

export class JobService {
  constructor(baseUrl = config.jobApi.baseUrl, timeoutMs = config.jobApi.timeoutMs) {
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
        const error = new Error(`Job Portal API Error: ${errorMsg}`);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (err) {
      clearTimeout(timer);
      if (err.name === 'AbortError') {
        throw new Error(`Job Portal API connection timed out after ${this.timeoutMs}ms at ${url.toString()}`);
      }
      if (err.cause?.code === 'ECONNREFUSED' || err.message?.includes('fetch failed')) {
        throw new Error(
          `Unable to connect to Job Portal Backend API at ${this.baseUrl}. ` +
          `Please verify that the job portal backend server is running on http://localhost:3000.`
        );
      }
      throw err;
    }
  }

  /**
   * Verify Job Portal API health / connectivity
   */
  async checkHealth() {
    try {
      const origin = new URL(this.baseUrl).origin;
      const res = await fetch(`${origin}/health`, { method: 'GET' });
      const data = await res.json().catch(() => null);
      return { available: res.ok, message: data?.message || 'Healthy', raw: data };
    } catch (err) {
      return { available: false, error: err.message };
    }
  }

  /**
   * Retrieve company job listings (defaults to retrieving all 100 vacancies)
   * Supports filtering by jobId, category, company, jobType, search keyword, and pagination.
   */
  async getJobListings(options = {}) {
    const { jobId, category, company, jobType, search, limit = 100, page = 1 } = options;

    // Fetch individual job listing if ID is provided
    if (jobId) {
      const res = await this.#request(`/jobs/${encodeURIComponent(jobId)}`);
      return {
        source: 'Job Portal Backend API',
        apiEndpoint: `${this.baseUrl}/jobs/${jobId}`,
        job: res.data || res,
      };
    }

    // Direct endpoint routing for category
    if (category) {
      const res = await this.#request(`/jobs/category/${encodeURIComponent(category)}`);
      const jobsList = Array.isArray(res.data) ? res.data : [];
      return {
        source: 'Job Portal Backend API',
        apiEndpoint: `${this.baseUrl}/jobs/category/${category}`,
        totalReturned: jobsList.length,
        filter: { category },
        jobs: jobsList,
      };
    }

    // Direct endpoint routing for jobType
    if (jobType) {
      const res = await this.#request(`/jobs/type/${encodeURIComponent(jobType)}`);
      const jobsList = Array.isArray(res.data) ? res.data : [];
      return {
        source: 'Job Portal Backend API',
        apiEndpoint: `${this.baseUrl}/jobs/type/${jobType}`,
        totalReturned: jobsList.length,
        filter: { jobType },
        jobs: jobsList,
      };
    }

    // Direct endpoint routing for company
    if (company) {
      const res = await this.#request(`/companies/${encodeURIComponent(company)}`);
      const jobsList = Array.isArray(res.data?.jobs) ? res.data.jobs : (Array.isArray(res.data) ? res.data : []);
      return {
        source: 'Job Portal Backend API',
        apiEndpoint: `${this.baseUrl}/companies/${company}`,
        totalReturned: jobsList.length,
        companyInfo: res.data?.company || { name: company },
        jobs: jobsList,
      };
    }

    // Direct endpoint routing for search
    if (search) {
      const res = await this.#request('/jobs/search', { q: search });
      const jobsList = Array.isArray(res.data) ? res.data : [];
      return {
        source: 'Job Portal Backend API',
        apiEndpoint: `${this.baseUrl}/jobs/search?q=${encodeURIComponent(search)}`,
        totalReturned: jobsList.length,
        filter: { search },
        jobs: jobsList,
      };
    }

    // Default: fetch all job vacancies (default limit=100 returns all 100 vacancies)
    const params = { limit, page };
    const res = await this.#request('/jobs', params);
    const jobsList = Array.isArray(res.data) ? res.data : [];

    return {
      source: 'Job Portal Backend API',
      apiEndpoint: `${this.baseUrl}/jobs`,
      totalReturned: jobsList.length,
      totalAvailable: res.total || jobsList.length,
      requestedLimit: limit,
      page: Number(page),
      jobs: jobsList,
    };
  }
}

export const jobService = new JobService();
