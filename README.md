<<<<<<< HEAD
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
=======
# Claude Student & Job MCP Server

**An AI-powered Model Context Protocol (MCP) integration connecting Claude Desktop with Student Data and Job Portal APIs.**

## Overview

The Claude Student & Job MCP Server is a Node.js-based integration project built using the Model Context Protocol (MCP).

It connects Claude Desktop with two independent backend REST APIs: a Student Data API and a Job Portal API.

Through MCP tools, Claude can retrieve student profiles, explore technical skills, access job vacancies, and obtain company information directly from the connected backend services.

The project demonstrates how Model Context Protocol can connect AI assistants with external applications and structured data sources.

## Project Architecture

```text
                  Claude Desktop
                        |
                        |
                  MCP Connection
                        |
                        v
                Node.js MCP Server
                        |
              ---------------------
              |                   |
              v                   v
        Student Data Tool   Job Listings Tool
              |                   |
              v                   v
         Student API          Job Portal API
         Port: 5000            Port: 3000
              |                   |
              v                   v
        Student Records       Job Listings
```

## Key Features

- **Claude Desktop Integration:** Connect Claude Desktop to backend services through MCP.
- **Student Data Retrieval:** Access student profiles using the Student Data API.
- **Technical Skill Information:** Retrieve student technical skills, categories, and subtopics.
- **Job Listing Retrieval:** Access job vacancies from the Job Portal API.
- **Company Information:** Retrieve company details and job requirements.
- **Independent MCP Tools:** Separate functionality for student information and job listings.
- **REST API Integration:** Communicate with existing backend applications using HTTP requests.
- **Local Execution:** Run and test the MCP server in a local development environment.

## MCP Tools

### 1. Student Data Tool

Connects to the Student Data API and retrieves student information.

**Data includes:**
- Student ID
- Student Name
- Email Address
- Mobile Number
- Technical Skills
- Skill Categories
- Skill Subtopics

API endpoint:

```http
GET http://localhost:5000/api/students
```

### 2. Company Job Listings Tool

Connects to the Job Portal Backend API and retrieves job and company information.

**Data includes:**
- Job ID
- Job Title
- Company Name
- Company Details
- Job Description
- Required Technical Skills
- Experience Requirements
- Job Location
- Employment Type
- Salary Information

API endpoint:

```http
GET http://localhost:3000/api/jobs
```

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| JavaScript | Application development |
| Model Context Protocol | AI-to-application communication |
| MCP SDK | MCP server implementation |
| Claude Desktop | MCP client |
| Express.js | Existing backend API services |
| REST APIs | Data communication |
| npm | Dependency management |

## Project Structure

The actual project structure may differ depending on implementation.

```text
claude-student-job-mcp-server/
│
├── src/
│   ├── server.js
│   ├── tools/
│   │   ├── studentTool.js
│   │   └── jobListingsTool.js
│   │
│   └── services/
│       ├── studentService.js
│       └── jobService.js
│
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the project:

- Node.js and npm
- Claude Desktop
- Git
- Student Data API
- Job Portal Backend API

## Installation

Clone the repository:

```bash
git clone https://github.com/YOUR-USERNAME/claude-student-job-mcp-server.git
```

Navigate to the project directory:

```bash
cd claude-student-job-mcp-server
```

Install dependencies:

```bash
npm install
```

## Backend API Configuration

The MCP server communicates with the following local backend services:

| Backend | API Endpoint |
|---|---|
| Student Data API | http://localhost:5000/api/students |
| Job Portal API | http://localhost:3000/api/jobs |

Ensure both backend applications are running before testing the MCP tools.

If your implementation uses environment variables, configure the API base URLs in your local `.env` file using the names documented in `.env.example`.

## Running the MCP Server

Use the start command configured in the project's `package.json`.

For example, if an npm start script is configured:

```bash
npm start
```

The MCP server should start using the configured local transport.

**Note:** The MCP server is launched by Claude Desktop according to its MCP configuration. Follow the transport and execution requirements of the actual implementation.

## Claude Desktop Integration

To connect the MCP server with Claude Desktop:

1. Open Claude Desktop.
2. Locate the Claude Desktop configuration file.
3. Add the MCP server configuration using the correct executable, project path, and arguments.
4. Configure required environment variables.
5. Save the configuration.
6. Restart Claude Desktop.
7. Verify that the MCP server is connected.
8. Check whether both MCP tools are available.

Use the actual server entry point and transport configuration from this project.

## Example Use Cases

**Student Information**

- Retrieve a student using their Student ID.
- Explore student profiles.
- Identify technical skills and skill categories.

**Job Discovery**

- Retrieve available job vacancies.
- Explore company information.
- Identify required technical skills.
- Search job opportunities based on technology requirements.

**AI-Assisted Interaction**

Use Claude Desktop to interact with the connected backend data through natural-language requests.

## Error Handling

The application should handle:

- Backend API connection failures.
- Invalid API responses.
- Missing student or job records.
- Network and request errors.
- MCP tool execution errors.

## Security Considerations

- Never commit `.env` files or private credentials.
- Exclude `node_modules` from Git.
- Use dummy datasets for public demonstrations.
- Do not publish personal or confidential information.
- Keep local Claude Desktop configuration files outside the public repository.

## Future Enhancements

- Advanced student-to-job skill matching.
- Job recommendations based on student profiles.
- Search and filtering capabilities.
- Additional MCP tools.
- Automated integration testing.
- Cloud deployment and remote MCP connectivity.

## Project Objective

The objective of this project is to demonstrate how Model Context Protocol can bridge AI assistants and existing backend applications, enabling Claude Desktop to retrieve and interact with structured student and job-related information.

## Author

Developed as a hands-on project exploring:

- Model Context Protocol
- AI Assistant Integration
- Node.js Backend Development
- REST API Integration
- Claude Desktop Connectivity

## License

This repository is published for educational and portfolio demonstration purposes. A suitable open-source license can be added if permission to distribute the source code is established.
>>>>>>> 60544962aa926982d6a1bdcdc049bd2e8fd9df86
