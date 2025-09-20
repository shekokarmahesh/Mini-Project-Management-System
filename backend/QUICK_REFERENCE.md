# 🚀 Quick Reference Guide - Project Management System

## 🏃‍♂️ Quick Start Commands

### Development Setup
```bash
# Start database
docker-compose up db -d

# Install dependencies
uv sync

# Run migrations
uv run manage.py migrate

# Create test data
uv run python create_test_data.py

# Start server
uv run manage.py runserver
```

### Production Setup
```bash
# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f web
```

## 🔗 Important URLs

- **Homepage**: http://localhost:8000/
- **Django Admin**: http://localhost:8000/admin/
- **GraphQL Playground**: http://localhost:8000/graphql/
- **Logs API**: http://localhost:8000/api/logs/
- **WebSocket**: ws://localhost:8000/ws/tasks/{org-slug}/

## 📊 Common GraphQL Queries

### Get All Projects
```graphql
query {
  allProjects {
    id
    name
    status
    organization {
      name
    }
  }
}
```

### Get Tasks with Filters
```graphql
query {
  allTasks(
    projectId: "1"
    status: ["TODO", "IN_PROGRESS"]
    search: "urgent"
  ) {
    id
    title
    status
    assigneeEmail
    project {
      name
    }
  }
}
```

### Create Task
```graphql
mutation {
  createTask(
    title: "New Task"
    description: "Task description"
    status: "TODO"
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

## 🔧 Management Commands

```bash
# Database
uv run manage.py migrate
uv run manage.py makemigrations
uv run manage.py dbshell
uv run manage.py shell

# User Management
uv run manage.py createsuperuser
uv run manage.py changepassword

# Development
uv run manage.py runserver
uv run manage.py collectstatic
uv run manage.py diffsettings

# Testing
uv run pytest
uv run pytest --cov
```

## 🐳 Docker Commands

```bash
# Services
docker-compose up -d
docker-compose down
docker-compose ps

# Logs
docker-compose logs web
docker-compose logs db
docker-compose logs -f web

# Execute commands
docker-compose exec web uv run manage.py shell
docker-compose exec web uv run manage.py createsuperuser

# Rebuild
docker-compose build web
docker-compose up --build
```

## 📁 Key Files

```
backend/
├── settings.py              # Django settings
├── urls.py                  # URL routing
├── middleware.py            # Custom middleware
├── logs_api.py              # REST API for logs
├── schema.py                # GraphQL schema
├── asgi.py                  # ASGI configuration
├── docker-compose.yml       # Docker services
├── pyproject.toml           # Dependencies
└── create_test_data.py      # Test data creation
```

## 🔍 Debugging

### Check Logs
```bash
# Performance logs
tail -f logs/performance.log

# Django logs
docker-compose logs web

# Database logs
docker-compose logs db
```

### Common Issues
```bash
# Database connection
docker-compose exec web uv run manage.py dbshell

# Reset database
docker-compose down -v
docker-compose up db -d
uv run manage.py migrate

# Check ports
netstat -tulpn | grep :8000
netstat -tulpn | grep :5432
```

## 📈 Performance Monitoring

### View Performance Logs
```bash
# Real-time logs
tail -f logs/performance.log

# Filter slow requests
grep "Slow request" logs/performance.log

# Check WebSocket connections
grep "WebSocket" logs/performance.log
```

### API Endpoints
```bash
# Get all logs
curl -H "X-Organization-Slug: acme-corp" "http://localhost:8000/api/logs/"

# Filter by level
curl -H "X-Organization-Slug: acme-corp" "http://localhost:8000/api/logs/?level=ERROR"

# Search logs
curl -H "X-Organization-Slug: acme-corp" "http://localhost:8000/api/logs/?search=slow"
```

## 🔐 Security Headers

### Required Headers
```http
Content-Type: application/json
X-Organization-Slug: your-organization-slug
```

### Example Requests
```bash
# GraphQL
curl -X POST \
  -H "Content-Type: application/json" \
  -H "X-Organization-Slug: acme-corp" \
  -d '{"query": "query { allProjects { id name } }"}' \
  http://localhost:8000/graphql/

# REST API
curl -H "X-Organization-Slug: acme-corp" \
  "http://localhost:8000/api/logs/"
```

## 🌐 WebSocket Testing

### JavaScript Example
```javascript
const ws = new WebSocket('ws://localhost:8000/ws/tasks/acme-corp/');

ws.onopen = () => console.log('Connected');
ws.onmessage = (event) => console.log('Received:', JSON.parse(event.data));
ws.onclose = () => console.log('Disconnected');

// Send ping
ws.send(JSON.stringify({ type: 'ping' }));
```

### curl Test
```bash
curl -i -N -H "Connection: Upgrade" \
  -H "Upgrade: websocket" \
  -H "Sec-WebSocket-Version: 13" \
  -H "Sec-WebSocket-Key: SGVsbG8sIHdvcmxkIQ==" \
  http://localhost:8000/ws/tasks/acme-corp/
```

## 📚 Environment Variables

### Required
```bash
SECRET_KEY=your-secret-key
DB_NAME=project_management_db
DB_USER=postgres
DB_PASSWORD=password
DB_HOST=localhost  # Use 'db' in Docker
DB_PORT=5432
```

### Optional
```bash
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
REDIS_URL=redis://localhost:6379/0
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

## 🚨 Emergency Commands

### Reset Everything
```bash
# Stop all services
docker-compose down -v

# Remove all data
docker-compose down -v --remove-orphans

# Start fresh
docker-compose up -d
uv run manage.py migrate
uv run python create_test_data.py
```

### Backup Database
```bash
# Create backup
docker-compose exec db pg_dump -U postgres project_management_db > backup.sql

# Restore backup
docker-compose exec -T db psql -U postgres project_management_db < backup.sql
```

### Check System Status
```bash
# Check services
docker-compose ps

# Check logs
docker-compose logs --tail=50 web

# Check database
docker-compose exec web uv run manage.py dbshell

# Check WebSocket
curl -I http://localhost:8000/ws/tasks/acme-corp/
```

## 📞 Support

- **Documentation**: [README.md](./README.md)
- **API Docs**: [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- **GraphQL Playground**: http://localhost:8000/graphql/
- **Django Admin**: http://localhost:8000/admin/
