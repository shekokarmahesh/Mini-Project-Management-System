# 📚 API Documentation - Project Management System

This document provides comprehensive documentation for all APIs available in the Project Management System backend.

## 📋 Table of Contents

- [GraphQL API](#-graphql-api)
- [REST API](#-rest-api)
- [WebSocket API](#-websocket-api)
- [Authentication](#-authentication)
- [Error Handling](#-error-handling)
- [Rate Limiting](#-rate-limiting)
- [Examples](#-examples)

## 🔍 GraphQL API

The GraphQL API provides flexible and efficient data querying for the project management system.

### Base URL
```
http://localhost:8000/graphql/
```

### GraphQL Playground
Access the interactive GraphQL playground at: http://localhost:8000/graphql/

### Headers Required
```http
Content-Type: application/json
X-Organization-Slug: your-organization-slug
```

---

## 📊 Queries

### Organizations

#### Get All Organizations
```graphql
query GetAllOrganizations {
  allOrganizations {
    id
    name
    slug
    contactEmail
    createdAt
  }
}
```

#### Get Organization Statistics
```graphql
query GetOrganizationStats($organizationId: ID!) {
  organizationStatistics(organizationId: $organizationId) {
    totalProjects
    activeProjects
    completedProjects
    totalTasks
    completedTasks
    overdueTasks
  }
}
```

**Variables:**
```json
{
  "organizationId": "1"
}
```

### Projects

#### Get All Projects
```graphql
query GetProjects($organizationSlug: String) {
  allProjects(organizationSlug: $organizationSlug) {
    id
    name
    description
    status
    dueDate
    createdAt
    organization {
      id
      name
      slug
    }
  }
}
```

**Variables:**
```json
{
  "organizationSlug": "acme-corp"
}
```

#### Get Single Project
```graphql
query GetProject($id: ID!) {
  project(id: $id) {
    id
    name
    description
    status
    dueDate
    createdAt
    organization {
      id
      name
      slug
    }
  }
}
```

### Tasks

#### Get All Tasks (with Advanced Filtering)
```graphql
query GetTasks(
  $projectId: ID
  $search: String
  $status: [String]
  $assigneeEmail: [String]
  $priority: [String]
  $dueDateFrom: DateTime
  $dueDateTo: DateTime
  $createdDateFrom: DateTime
  $createdDateTo: DateTime
  $tags: [String]
) {
  allTasks(
    projectId: $projectId
    search: $search
    status: $status
    assigneeEmail: $assigneeEmail
    priority: $priority
    dueDateFrom: $dueDateFrom
    dueDateTo: $dueDateTo
    createdDateFrom: $createdDateFrom
    createdDateTo: $createdDateTo
    tags: $tags
  ) {
    id
    title
    description
    status
    assigneeEmail
    dueDate
    createdAt
    project {
      id
      name
      organization {
        id
        slug
      }
    }
    comments {
      id
      content
      authorEmail
      createdAt
    }
  }
}
```

**Example Variables:**
```json
{
  "projectId": "1",
  "search": "urgent",
  "status": ["TODO", "IN_PROGRESS"],
  "assigneeEmail": ["john@example.com"],
  "dueDateFrom": "2024-01-01T00:00:00Z",
  "dueDateTo": "2024-12-31T23:59:59Z"
}
```

#### Get Tasks by Project
```graphql
query GetTasksByProject($projectId: ID!) {
  tasksByProject(projectId: $projectId) {
    id
    title
    description
    status
    assigneeEmail
    dueDate
    createdAt
    comments {
      id
      content
      authorEmail
      createdAt
    }
  }
}
```

#### Get Tasks by Status
```graphql
query GetTasksByStatus($status: String!) {
  tasksByStatus(status: $status) {
    id
    title
    description
    status
    assigneeEmail
    dueDate
    createdAt
    project {
      id
      name
    }
  }
}
```

#### Get Task Comments
```graphql
query GetTaskComments($taskId: ID!) {
  taskComments(taskId: $taskId) {
    id
    content
    authorEmail
    createdAt
  }
}
```

---

## ✏️ Mutations

### Organizations

#### Create Organization
```graphql
mutation CreateOrganization($name: String!, $contactEmail: String!, $slug: String) {
  createOrganization(name: $name, contactEmail: $contactEmail, slug: $slug) {
    organization {
      id
      name
      slug
      contactEmail
      createdAt
    }
  }
}
```

**Variables:**
```json
{
  "name": "Acme Corporation",
  "contactEmail": "contact@acme.com",
  "slug": "acme-corp"
}
```

#### Update Organization
```graphql
mutation UpdateOrganization($id: ID!, $name: String, $contactEmail: String, $slug: String) {
  updateOrganization(id: $id, name: $name, contactEmail: $contactEmail, slug: $slug) {
    organization {
      id
      name
      slug
      contactEmail
      createdAt
    }
  }
}
```

### Projects

#### Create Project
```graphql
mutation CreateProject(
  $name: String!
  $description: String
  $status: String
  $dueDate: Date
  $organizationSlug: String!
) {
  createProject(
    name: $name
    description: $description
    status: $status
    dueDate: $dueDate
    organizationSlug: $organizationSlug
  ) {
    project {
      id
      name
      description
      status
      dueDate
      createdAt
      organization {
        id
        name
        slug
      }
    }
  }
}
```

**Variables:**
```json
{
  "name": "Website Redesign",
  "description": "Complete redesign of company website",
  "status": "ACTIVE",
  "dueDate": "2024-06-30",
  "organizationSlug": "acme-corp"
}
```

#### Update Project
```graphql
mutation UpdateProject(
  $id: ID!
  $name: String
  $description: String
  $status: String
  $dueDate: Date
) {
  updateProject(
    id: $id
    name: $name
    description: $description
    status: $status
    dueDate: $dueDate
  ) {
    project {
      id
      name
      description
      status
      dueDate
      createdAt
    }
  }
}
```

#### Delete Project
```graphql
mutation DeleteProject($id: ID!) {
  deleteProject(id: $id) {
    success
    errors
  }
}
```

### Tasks

#### Create Task
```graphql
mutation CreateTask(
  $title: String!
  $description: String
  $status: String
  $assigneeEmail: String
  $dueDate: DateTime
  $projectId: ID!
) {
  createTask(
    title: $title
    description: $description
    status: $status
    assigneeEmail: $assigneeEmail
    dueDate: $dueDate
    projectId: $projectId
  ) {
    task {
      id
      title
      description
      status
      assigneeEmail
      dueDate
      createdAt
      project {
        id
        name
      }
    }
  }
}
```

**Variables:**
```json
{
  "title": "Design Homepage",
  "description": "Create new homepage design mockups",
  "status": "TODO",
  "assigneeEmail": "designer@acme.com",
  "dueDate": "2024-03-15T10:00:00Z",
  "projectId": "1"
}
```

#### Update Task
```graphql
mutation UpdateTask(
  $id: ID!
  $title: String
  $description: String
  $status: String
  $assigneeEmail: String
  $dueDate: DateTime
) {
  updateTask(
    id: $id
    title: $title
    description: $description
    status: $status
    assigneeEmail: $assigneeEmail
    dueDate: $dueDate
  ) {
    task {
      id
      title
      description
      status
      assigneeEmail
      dueDate
      createdAt
    }
  }
}
```

#### Delete Task
```graphql
mutation DeleteTask($id: ID!) {
  deleteTask(id: $id) {
    success
    errors
  }
}
```

#### Add Task Comment
```graphql
mutation AddTaskComment(
  $taskId: ID!
  $content: String!
  $authorEmail: String!
) {
  addTaskComment(taskId: $taskId, content: $content, authorEmail: $authorEmail) {
    comment {
      id
      content
      authorEmail
      createdAt
    }
  }
}
```

**Variables:**
```json
{
  "taskId": "1",
  "content": "This looks great! Let's proceed with the implementation.",
  "authorEmail": "manager@acme.com"
}
```

---

## 🌐 REST API

### Performance Logs API

#### Get Performance Logs
```http
GET /api/logs/
```

**Query Parameters:**
- `page` (int): Page number (default: 1)
- `page_size` (int): Items per page (default: 50)
- `level` (string): Filter by log level (INFO, WARNING, ERROR, DEBUG)
- `module` (string): Filter by module name
- `search` (string): Search term for log messages

**Headers:**
```http
Content-Type: application/json
X-Organization-Slug: your-organization-slug
```

**Response:**
```json
{
  "success": true,
  "logs": [
    {
      "id": "2024-01-15_10:30:45_123456789",
      "timestamp": "2024-01-15 10:30:45,123",
      "level": "INFO",
      "module": "middleware",
      "message": "Request completed",
      "duration_ms": 45.67,
      "db_query_count": 3,
      "db_query_time_ms": 12.34,
      "status_code": 200,
      "method": "POST",
      "path": "/graphql/",
      "organization_slug": "acme-corp",
      "ip_address": "127.0.0.1",
      "user_agent": "Mozilla/5.0..."
    }
  ],
  "pagination": {
    "current_page": 1,
    "total_pages": 10,
    "total_count": 500,
    "has_next": true,
    "has_previous": false
  }
}
```

**Example Requests:**

```bash
# Get all logs
curl -H "X-Organization-Slug: acme-corp" "http://localhost:8000/api/logs/"

# Filter by level
curl -H "X-Organization-Slug: acme-corp" "http://localhost:8000/api/logs/?level=ERROR"

# Search logs
curl -H "X-Organization-Slug: acme-corp" "http://localhost:8000/api/logs/?search=slow"

# Paginated results
curl -H "X-Organization-Slug: acme-corp" "http://localhost:8000/api/logs/?page=2&page_size=25"
```

---

## 🔌 WebSocket API

### Real-time Updates

The WebSocket API provides real-time updates for tasks and projects within an organization.

#### Connection URL
```
ws://localhost:8000/ws/tasks/{organization_slug}/
```

#### Connection Example
```javascript
const ws = new WebSocket('ws://localhost:8000/ws/tasks/acme-corp/');

ws.onopen = function(event) {
    console.log('WebSocket connected');
};

ws.onmessage = function(event) {
    const data = JSON.parse(event.data);
    console.log('Received:', data);
};

ws.onclose = function(event) {
    console.log('WebSocket disconnected');
};
```

#### Message Types

##### Task Updates
```json
{
  "type": "task_update",
  "data": {
    "id": "1",
    "title": "Updated Task Title",
    "description": "Updated description",
    "status": "IN_PROGRESS",
    "assigneeEmail": "user@example.com",
    "dueDate": "2024-03-15T10:00:00Z",
    "createdAt": "2024-01-15T10:00:00Z",
    "project": {
      "id": "1",
      "name": "Website Redesign",
      "organization": {
        "id": "1",
        "slug": "acme-corp"
      }
    },
    "comments": [...]
  }
}
```

##### Task Created
```json
{
  "type": "task_created",
  "data": {
    "id": "2",
    "title": "New Task",
    "description": "Task description",
    "status": "TODO",
    "assigneeEmail": "user@example.com",
    "dueDate": "2024-03-20T10:00:00Z",
    "createdAt": "2024-01-15T10:30:00Z",
    "project": {
      "id": "1",
      "name": "Website Redesign",
      "organization": {
        "id": "1",
        "slug": "acme-corp"
      }
    },
    "comments": []
  }
}
```

##### Task Deleted
```json
{
  "type": "task_deleted",
  "data": {
    "id": "1",
    "project": {
      "id": "1",
      "organization": {
        "slug": "acme-corp"
      }
    }
  }
}
```

##### Project Updates
```json
{
  "type": "project_created",
  "data": {
    "id": "2",
    "name": "New Project",
    "description": "Project description",
    "status": "ACTIVE",
    "dueDate": "2024-06-30T00:00:00Z",
    "createdAt": "2024-01-15T10:30:00Z",
    "organization": {
      "id": "1",
      "slug": "acme-corp"
    }
  }
}
```

#### Ping/Pong
```json
// Send ping
{
  "type": "ping"
}

// Receive pong
{
  "type": "pong"
}
```

---

## 🔐 Authentication

### Organization-based Access Control

All API requests require an organization context for multi-tenant security.

#### Required Headers
```http
X-Organization-Slug: your-organization-slug
```

#### GraphQL Context
The organization slug is automatically extracted from the request headers and validated against the database.

#### WebSocket Authentication
WebSocket connections are automatically validated against the organization slug in the URL path.

---

## ❌ Error Handling

### GraphQL Errors

#### Validation Errors
```json
{
  "errors": [
    {
      "message": "Variable '$dueDate' of type 'Date' used in position expecting type 'DateTime'.",
      "locations": [
        {
          "line": 1,
          "column": 110
        }
      ],
      "path": null
    }
  ],
  "data": null
}
```

#### Permission Errors
```json
{
  "errors": [
    {
      "message": "Access denied to organization 'invalid-org'",
      "locations": null,
      "path": ["allProjects"]
    }
  ],
  "data": {
    "allProjects": null
  }
}
```

### REST API Errors

#### 400 Bad Request
```json
{
  "success": false,
  "error": "Invalid query parameters"
}
```

#### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Database connection failed"
}
```

### WebSocket Errors

#### Connection Rejected
```json
{
  "type": "error",
  "message": "Organization 'invalid-org' does not exist"
}
```

---

## 📊 Rate Limiting

### Current Implementation
- No explicit rate limiting implemented
- Relies on Django's built-in request handling
- WebSocket connections are limited by server resources

### Recommended Limits
- GraphQL queries: 100 requests/minute per organization
- REST API: 1000 requests/minute per organization
- WebSocket connections: 10 concurrent connections per organization

---

## 📝 Examples

### Complete Task Management Workflow

#### 1. Create Organization
```graphql
mutation {
  createOrganization(
    name: "Acme Corporation"
    contactEmail: "contact@acme.com"
    slug: "acme-corp"
  ) {
    organization {
      id
      name
      slug
    }
  }
}
```

#### 2. Create Project
```graphql
mutation {
  createProject(
    name: "Website Redesign"
    description: "Complete website redesign project"
    status: "ACTIVE"
    dueDate: "2024-06-30"
    organizationSlug: "acme-corp"
  ) {
    project {
      id
      name
      status
    }
  }
}
```

#### 3. Create Task
```graphql
mutation {
  createTask(
    title: "Design Homepage"
    description: "Create homepage design mockups"
    status: "TODO"
    assigneeEmail: "designer@acme.com"
    dueDate: "2024-03-15T10:00:00Z"
    projectId: "1"
  ) {
    task {
      id
      title
      status
    }
  }
}
```

#### 4. Add Comment
```graphql
mutation {
  addTaskComment(
    taskId: "1"
    content: "Great work! Let's proceed with implementation."
    authorEmail: "manager@acme.com"
  ) {
    comment {
      id
      content
      authorEmail
      createdAt
    }
  }
}
```

#### 5. Update Task Status
```graphql
mutation {
  updateTask(
    id: "1"
    status: "IN_PROGRESS"
  ) {
    task {
      id
      title
      status
    }
  }
}
```

### Advanced Task Filtering

#### Complex Search Query
```graphql
query {
  allTasks(
    search: "urgent"
    status: ["TODO", "IN_PROGRESS"]
    assigneeEmail: ["john@acme.com", "jane@acme.com"]
    dueDateFrom: "2024-01-01T00:00:00Z"
    dueDateTo: "2024-03-31T23:59:59Z"
  ) {
    id
    title
    description
    status
    assigneeEmail
    dueDate
    project {
      name
    }
  }
}
```

### Real-time Updates with WebSocket

#### JavaScript Example
```javascript
class TaskWebSocket {
  constructor(organizationSlug) {
    this.organizationSlug = organizationSlug;
    this.ws = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
  }

  connect() {
    this.ws = new WebSocket(`ws://localhost:8000/ws/tasks/${this.organizationSlug}/`);
    
    this.ws.onopen = () => {
      console.log('WebSocket connected');
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.handleMessage(data);
    };

    this.ws.onclose = () => {
      console.log('WebSocket disconnected');
      this.reconnect();
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }

  handleMessage(data) {
    switch (data.type) {
      case 'task_update':
        this.updateTask(data.data);
        break;
      case 'task_created':
        this.addTask(data.data);
        break;
      case 'task_deleted':
        this.removeTask(data.data.id);
        break;
      case 'project_created':
        this.addProject(data.data);
        break;
      case 'project_updated':
        this.updateProject(data.data);
        break;
      case 'project_deleted':
        this.removeProject(data.data.id);
        break;
    }
  }

  reconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => {
        console.log(`Reconnecting... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        this.connect();
      }, 3000);
    }
  }

  ping() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'ping' }));
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
    }
  }
}

// Usage
const taskWS = new TaskWebSocket('acme-corp');
taskWS.connect();

// Send ping every 30 seconds
setInterval(() => taskWS.ping(), 30000);
```

---

## 🔧 Development Tools

### GraphQL Playground
Access the interactive GraphQL playground at: http://localhost:8000/graphql/

### API Testing with curl

#### Test GraphQL Query
```bash
curl -X POST \
  -H "Content-Type: application/json" \
  -H "X-Organization-Slug: acme-corp" \
  -d '{"query": "query { allProjects { id name status } }"}' \
  http://localhost:8000/graphql/
```

#### Test REST API
```bash
curl -H "X-Organization-Slug: acme-corp" \
  "http://localhost:8000/api/logs/?level=ERROR&page=1&page_size=10"
```

#### Test WebSocket Connection
```bash
curl -i -N -H "Connection: Upgrade" \
  -H "Upgrade: websocket" \
  -H "Sec-WebSocket-Version: 13" \
  -H "Sec-WebSocket-Key: SGVsbG8sIHdvcmxkIQ==" \
  http://localhost:8000/ws/tasks/acme-corp/
```

---

## 📚 Additional Resources

- [GraphQL Documentation](https://graphql.org/learn/)
- [Django GraphQL Integration](https://docs.graphene-python.org/projects/django/)
- [WebSocket Protocol](https://tools.ietf.org/html/rfc6455)
- [Django Channels](https://channels.readthedocs.io/)

---

## 🆘 Support

For API support and questions:
- Check the [README.md](./README.md) for setup instructions
- Review the [Troubleshooting](./README.md#-troubleshooting) section
- Check the Django logs for detailed error information
- Use the GraphQL playground for interactive testing
