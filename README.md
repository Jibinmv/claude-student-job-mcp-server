# Unified MCP Server: Student Data & Job Listings Integration

A single centralized **Model Context Protocol (MCP)** server that connects to two independent Node.js backend systems:
1. **Student Data API** (running on `http://localhost:5000`)
2. **Job Portal Backend API** (running on `http://localhost:3000`)

The server exposes **exactly two independent tools** without mixing or overwriting data:
- `student_data_tool`: Retrieves student details, technical skills, categories, and subtopics across all 100 student records.
- `company_job_listings_tool`: Retrieves job titles, descriptions, required skills, and complete company contact details across all 100 job listings.

---

## 🏗️ Architecture

```
                               ┌──────────────────────────────────────────────┐
                               │                 AI Client                    │
                               │  (Antigravity, Claude Desktop, Cursor, etc.) │
                               └──────────────────────┬───────────────────────┘
                                                      │ MCP Protocol (stdio)
                                                      ▼
                               ┌──────────────────────────────────────────────┐
                               │           Unified MCP Server                 │
                               │      (unified-student-job-mcp-server)        │
                               └──────────────┬────────────────┬──────────────┘
                                              │                │
                      Tool 1: student_data_tool                Tool 2: company_job_listings_tool
                                              │                │
                        HTTP GET (localhost:5000)            HTTP GET (localhost:3000)
                                              ▼                ▼
                     ┌───────────────────────────┐    ┌───────────────────────────┐
                     │     Student Data API      │    │     Job Portal API        │
                     │     (Port 5000 / REST)    │    │     (Port 3000 / REST)    │
                     ├───────────────────────────┤    ├───────────────────────────┤
                     │ • 100 Student Records     │    │ • 100 Job Vacancies       │
                     │ • Personal Info & Contact │    │ • Company Details & Phone │
                     │ • Skill Categories        │    │ • Required Tech Skills    │
                     │ • Subtopics & Taxonomy    │    │ • Subtopics & Categories  │
                     └───────────────────────────┘    └───────────────────────────┘
```

---

## 📁 Project Structure

```
unified-mcp-server/
├── package.json                   # Dependencies (@modelcontextprotocol/sdk, zod)
├── README.md                      # Complete documentation & usage guide
└── src/
    ├── config.js                  # Centralized endpoint configuration
    ├── server.js                  # Single MCP server entry point (stdio transport)
    ├── services/
    │   ├── studentService.js      # Dedicated HTTP client for Student Data API (Port 5000)
    │   └── jobService.js          # Dedicated HTTP client for Job Portal API (Port 3000)
    ├── tools/
    │   ├── studentTool.js         # Tool 1: student_data_tool implementation
    │   └── jobTool.js             # Tool 2: company_job_listings_tool implementation
    └── test/
        └── test-integration.js    # Comprehensive automated test suite (24 tests)
```

---

## 🛠️ The Two Independent MCP Tools

### Tool 1: `student_data_tool`
- **Source:** Student Data API (`http://localhost:5000/api`)
- **Capacity:** Full access to all 100 student records.
- **Data returned:** Student ID, Full Name, Email, Mobile number, and Skills array (with category, skill name, and subtopics list).
- **Parameters:**
  - `studentId` *(optional, string)*: Specific student ID (e.g., `"STU001"`).
  - `category` *(optional, string)*: Filter by skill category (e.g., `"Python"`, `"Database"`, `"Cybersecurity"`).
  - `skill` *(optional, string)*: Filter by specific skill (e.g., `"Python Programming"`).
  - `search` *(optional, string)*: Full-text search across names, skills, and subtopics.
  - `limit` *(optional, number, default 100)*: Maximum records to return (defaults to 100 to retrieve all students).
  - `page` *(optional, number, default 1)*: Pagination page.

### Tool 2: `company_job_listings_tool`
- **Source:** Job Portal Backend API (`http://localhost:3000/api`)
- **Capacity:** Full access to all 100 job listings.
- **Data returned:** Job ID, Job Title, Tech Category, Company (Name, Email, Website, Phone, City, State, Country, Address), Description, Required Technical Skills, Skillset & Subtopics, Experience, Education, Location, Job Type, Salary Range, and Deadlines.
- **Parameters:**
  - `jobId` *(optional, string)*: Specific job ID (e.g., `"JOB-001"`).
  - `category` *(optional, string)*: Filter by technology stack (e.g., `"Python"`, `"Java"`, `"MERN Stack"`, `"AI/ML"`, `"Cybersecurity"`).
  - `company` *(optional, string)*: Filter by company name (e.g., `"Nexus Cloud Systems"`).
  - `jobType` *(optional, string)*: Filter by employment type (e.g., `"Full-time"`, `"Remote"`).
  - `search` *(optional, string)*: Search keyword across titles, skills, and descriptions.
  - `limit` *(optional, number, default 100)*: Maximum records to return (defaults to 100 to retrieve all vacancies).
  - `page` *(optional, number, default 1)*: Pagination page.

---

## 🚀 Running and Testing

### 1. Ensure Both Backends Are Running
- Student Data API on Port `5000`: `http://localhost:5000/api`
- Job Portal API on Port `3000`: `http://localhost:3000/api`

### 2. Run the Automated Test Suite
From the `unified-mcp-server` directory:
```bash
npm test
```
This executes 24 automated assertions validating pre-flight health, tool registration, retrieval of all 100 student records and 100 job listings, parameter filtering, data isolation, and error handling.

### 3. Start the MCP Server
```bash
npm start
```
The server will run on `stdio` transport, ready to handle incoming MCP requests from any AI client.

---

## ⚙️ Connecting to MCP Clients (e.g. Claude Desktop / Antigravity)

Add this entry to your `claude_desktop_config.json` or MCP settings:

```json
{
  "mcpServers": {
    "unified-student-jobs": {
      "command": "node",
      "args": [
        "C:\\mcp server\\unified-mcp-server\\src\\server.js"
      ],
      "env": {
        "STUDENT_API_URL": "http://localhost:5000/api",
        "JOB_API_URL": "http://localhost:3000/api"
      }
    }
  }
}
```
