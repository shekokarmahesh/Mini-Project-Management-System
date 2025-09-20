# Project Management System - Django Backend

A Django backend with GraphQL API for a project management system, using PostgreSQL with Docker.

## 🚀 Quick Start with Docker

### Prerequisites
- Docker and Docker Compose installed
- Git

### 1. Start PostgreSQL Database
```bash
# Start only the database service
docker-compose up db -d

# Check if database is running
docker-compose ps
```

### 2. Run Django Locally with PostgreSQL
```bash
# Install dependencies
uv sync

# Run migrations
uv run manage.py migrate

# Start Django development server
uv run manage.py runserver
```

### 3. Access the Application
- **Homepage**: http://localhost:8000/
- **Django Admin**: http://localhost:8000/admin/
- **GraphQL Playground**: http://localhost:8000/graphql/

## 🐳 Full Docker Setup

### Run Everything with Docker
```bash
# Build and start all services
docker-compose up --build

# Run in background
docker-compose up -d --build
```

### Stop Services
```bash
# Stop all services
docker-compose down

# Stop and remove volumes (WARNING: This will delete all data)
docker-compose down -v
```

## 📊 Database Management

### Connect to PostgreSQL
```bash
# Using Docker
docker-compose exec db psql -U postgres -d project_management_db

# Using local client (if PostgreSQL client is installed)
psql -h localhost -U postgres -d project_management_db
```

### Reset Database
```bash
# Stop services and remove volumes
docker-compose down -v

# Start fresh
docker-compose up db -d
uv run manage.py migrate
```

## 🔧 Development Commands

### Django Management
```bash
# Create superuser
uv run manage.py createsuperuser

# Run migrations
uv run manage.py migrate

# Collect static files
uv run manage.py collectstatic

# Run tests
uv run pytest

# Format code
uv run black .

# Lint code
uv run flake8
```

### Docker Commands
```bash
# View logs
docker-compose logs web
docker-compose logs db

# Execute commands in container
docker-compose exec web uv run manage.py shell
docker-compose exec web uv run manage.py createsuperuser

# Rebuild specific service
docker-compose build web
```

## 🗄️ Database Models

- **Organization**: name, slug, contact_email, created_at
- **Project**: organization (FK), name, description, status, due_date, created_at
- **Task**: project (FK), title, description, status, assignee_email, due_date, created_at
- **TaskComment**: task (FK), content, author_email, created_at

## 🔍 GraphQL API

### Available Queries
```graphql
query {
  allOrganizations {
    id
    name
    slug
    contactEmail
  }
  allProjects {
    id
    name
    status
    organization {
      name
    }
  }
  allTasks {
    id
    title
    status
    project {
      name
    }
  }
}
```

## 🛠️ Environment Variables

The application uses environment variables for configuration. Copy `.env.example` to `.env` and customize:

```bash
# Copy the example file
cp .env.example .env

# Edit the .env file with your settings
# The .env file is gitignored for security
```

### Key Environment Variables:

**Database Configuration:**
- `DB_NAME`: Database name (default: project_management_db)
- `DB_USER`: Database user (default: postgres)
- `DB_PASSWORD`: Database password (default: password)
- `DB_HOST`: Database host (default: localhost, use 'db' in Docker)
- `DB_PORT`: Database port (default: 5432)

**Django Configuration:**
- `SECRET_KEY`: Django secret key (REQUIRED - change in production)
- `DEBUG`: Debug mode (default: True)
- `ALLOWED_HOSTS`: Comma-separated list of allowed hosts

**Optional Configuration:**
- `EMAIL_*`: Email settings for notifications
- `REDIS_URL`: Redis URL for caching
- `CORS_ALLOWED_ORIGINS`: CORS origins for frontend integration

## 📁 Project Structure

```
backend/
├── docker-compose.yml          # Docker services configuration
├── Dockerfile                  # Django app container
├── .dockerignore              # Docker ignore file
├── init.sql                   # Database initialization
├── manage.py                  # Django management script
├── pyproject.toml             # uv project configuration
├── organizations/             # Organizations app
├── projects/                  # Projects app
├── tasks/                     # Tasks app
└── project_management/        # Main project configuration
```

## 🚨 Troubleshooting

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker-compose ps

# Check database logs
docker-compose logs db

# Test database connection
docker-compose exec web uv run manage.py dbshell
```

### Port Conflicts
If ports 8000 or 5432 are already in use:
```bash
# Check what's using the ports
netstat -tulpn | grep :8000
netstat -tulpn | grep :5432

# Stop conflicting services or change ports in docker-compose.yml
```

### Permission Issues
```bash
# Fix file permissions
sudo chown -R $USER:$USER .

# Rebuild containers
docker-compose down
docker-compose up --build
```
