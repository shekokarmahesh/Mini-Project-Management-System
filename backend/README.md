# 🚀 Project Management System - Django Backend

A comprehensive Django backend with GraphQL API, WebSocket support, and performance monitoring for a multi-tenant project management system.

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Quick Start](#-quick-start)
- [Development Setup](#-development-setup)
- [API Documentation](#-api-documentation)
- [Performance Monitoring](#-performance-monitoring)
- [WebSocket Support](#-websocket-support)
- [Database Models](#-database-models)
- [Environment Configuration](#-environment-configuration)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)

## ✨ Features

### Core Features
- **Multi-tenant Architecture**: Organization-based data isolation
- **GraphQL API**: Flexible and efficient data querying
- **Real-time Updates**: WebSocket support for live collaboration
- **Performance Monitoring**: Comprehensive logging and metrics
- **Advanced Filtering**: Complex search and filter capabilities
- **REST API**: Additional REST endpoints for logs and monitoring

### Technical Features
- **Django 5.2**: Latest Django framework
- **PostgreSQL**: Robust relational database
- **Redis**: Caching and WebSocket channel layer
- **Daphne**: ASGI server for WebSocket support
- **Docker**: Containerized development and deployment
- **Performance Middleware**: Request/response time tracking
- **Database Query Monitoring**: Slow query detection

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Django        │    │   PostgreSQL    │
│   (React)       │◄──►│   Backend       │◄──►│   Database      │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │     Redis       │
                       │   (WebSocket    │
                       │   Channel Layer)│
                       └─────────────────┘
```

### Multi-tenant Security
- Organization-based data isolation
- Middleware-enforced access control
- GraphQL context validation
- WebSocket room isolation

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose
- Python 3.11+ (for local development)
- uv (Python package manager)

### 1. Clone and Setup
```bash
git clone <repository-url>
cd backend
cp .env.example .env
```

### 2. Start with Docker
```bash
# Start all services
docker-compose up -d

# Or start only database for local development
docker-compose up db -d
```

### 3. Run Django Locally
```bash
# Install dependencies
uv sync

# Run migrations
uv run manage.py migrate

# Create superuser
uv run manage.py createsuperuser

# Start development server
uv run manage.py runserver
```

### 4. Access the Application
- **Homepage**: http://localhost:8000/
- **Django Admin**: http://localhost:8000/admin/
- **GraphQL Playground**: http://localhost:8000/graphql/
- **Logs API**: http://localhost:8000/api/logs/

## 🛠️ Development Setup

### Local Development with Docker Database
```bash
# Start PostgreSQL
docker-compose up db -d

# Install Python dependencies
uv sync

# Run migrations
uv run manage.py migrate

# Create test data
uv run python create_test_data.py

# Start Django development server
uv run manage.py runserver
```

### Full Docker Development
```bash
# Build and start all services
docker-compose up --build

# View logs
docker-compose logs -f web

# Execute commands in container
docker-compose exec web uv run manage.py shell
docker-compose exec web uv run manage.py createsuperuser
```

### Development Commands
```bash
# Django Management
uv run manage.py migrate                    # Run migrations
uv run manage.py makemigrations            # Create migrations
uv run manage.py createsuperuser           # Create admin user
uv run manage.py shell                     # Django shell
uv run manage.py dbshell                   # Database shell
uv run manage.py collectstatic             # Collect static files

# Testing
uv run pytest                              # Run tests
uv run pytest --cov                       # Run tests with coverage

# Code Quality
uv run black .                             # Format code
uv run flake8                              # Lint code
uv run mypy .                              # Type checking

# Performance Monitoring
uv run python -m daphne project_management.asgi:application --bind 0.0.0.0 --port 8000
```

## 📊 Database Models

### Organization Model
```python
class Organization(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    contact_email = models.EmailField()
    created_at = models.DateTimeField(auto_now_add=True)
```

### Project Model
```python
class Project(models.Model):
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('COMPLETED', 'Completed'),
        ('ON_HOLD', 'On Hold'),
    ]
    
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')
    due_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
```

### Task Model
```python
class Task(models.Model):
    STATUS_CHOICES = [
        ('TODO', 'To Do'),
        ('IN_PROGRESS', 'In Progress'),
        ('DONE', 'Done'),
    ]
    
    project = models.ForeignKey(Project, on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='TODO')
    assignee_email = models.EmailField(blank=True)
    due_date = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
```

### TaskComment Model
```python
class TaskComment(models.Model):
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='comments')
    content = models.TextField()
    author_email = models.EmailField()
    created_at = models.DateTimeField(auto_now_add=True)
```

## 🔧 Environment Configuration

### Required Environment Variables
```bash
# Database Configuration
DB_NAME=project_management_db
DB_USER=postgres
DB_PASSWORD=password
DB_HOST=localhost  # Use 'db' in Docker
DB_PORT=5432

# Django Configuration
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Redis Configuration (for WebSocket)
REDIS_URL=redis://localhost:6379/0

# CORS Configuration
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### Optional Environment Variables
```bash
# Email Configuration
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password

# Logging Configuration
LOG_LEVEL=INFO
LOG_FILE=logs/performance.log

# Performance Monitoring
PERFORMANCE_MONITORING=True
SLOW_QUERY_THRESHOLD=100  # milliseconds
```

## 📁 Project Structure

```
backend/
├── 📁 organizations/              # Organizations app
│   ├── models.py                  # Organization model
│   ├── queries.py                 # GraphQL queries
│   ├── mutations.py               # GraphQL mutations
│   └── types.py                   # GraphQL types
├── 📁 projects/                   # Projects app
│   ├── models.py                  # Project model
│   ├── queries.py                 # GraphQL queries
│   ├── mutations.py               # GraphQL mutations
│   └── types.py                   # GraphQL types
├── 📁 tasks/                      # Tasks app
│   ├── models.py                  # Task and TaskComment models
│   ├── queries.py                 # GraphQL queries with advanced filtering
│   ├── mutations.py               # GraphQL mutations
│   ├── types.py                   # GraphQL types
│   ├── consumers.py               # WebSocket consumers
│   └── signals.py                 # Django signals for WebSocket
├── 📁 project_management/         # Main project configuration
│   ├── settings.py                # Django settings
│   ├── urls.py                    # URL configuration
│   ├── schema.py                  # GraphQL schema
│   ├── asgi.py                    # ASGI configuration
│   ├── middleware.py              # Custom middleware
│   └── logs_api.py                # REST API for logs
├── 📁 logs/                       # Log files
│   ├── performance.log            # General performance logs
│   └── performance_metrics.log    # Detailed metrics
├── docker-compose.yml             # Docker services
├── Dockerfile                     # Django container
├── pyproject.toml                # uv project configuration
├── create_test_data.py            # Test data creation
└── README.md                      # This file
```

## 🚨 Troubleshooting

### Common Issues

#### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker-compose ps

# Check database logs
docker-compose logs db

# Test database connection
docker-compose exec web uv run manage.py dbshell

# Reset database
docker-compose down -v
docker-compose up db -d
uv run manage.py migrate
```

#### WebSocket Connection Issues
```bash
# Check Redis is running
docker-compose ps redis

# Check WebSocket logs
docker-compose logs web | grep WebSocket

# Test WebSocket connection
curl -i -N -H "Connection: Upgrade" -H "Upgrade: websocket" -H "Sec-WebSocket-Version: 13" -H "Sec-WebSocket-Key: SGVsbG8sIHdvcmxkIQ==" http://localhost:8000/ws/tasks/acme-corp/
```

#### Performance Issues
```bash
# Check performance logs
tail -f logs/performance.log

# Monitor database queries
uv run manage.py shell
>>> from django.db import connection
>>> connection.queries

# Check slow queries
grep "Slow queries" logs/performance.log
```

#### Port Conflicts
```bash
# Check what's using ports
netstat -tulpn | grep :8000
netstat -tulpn | grep :5432
netstat -tulpn | grep :6379

# Change ports in docker-compose.yml if needed
```

### Debug Mode
```bash
# Enable debug logging
export DEBUG=True
export LOG_LEVEL=DEBUG

# Run with verbose output
uv run manage.py runserver --verbosity=2

# Check Django settings
uv run manage.py diffsettings
```

## 📈 Performance Monitoring

The system includes comprehensive performance monitoring:

### Middleware Monitoring
- Request/response time tracking
- Database query counting
- Memory usage monitoring
- Slow query detection

### Log Files
- `logs/performance.log`: General performance metrics
- `logs/performance_metrics.log`: Detailed performance data

### WebSocket Performance
- Connection latency tracking
- Message processing time
- Real-time update performance

### API Endpoints
- `GET /api/logs/`: Fetch performance logs
- Query parameters: `level`, `module`, `search`, `page`, `page_size`

## 🔒 Security Features

### Multi-tenancy Security
- Organization-based data isolation
- Middleware-enforced access control
- GraphQL context validation
- WebSocket room isolation

### Authentication & Authorization
- Django's built-in authentication
- Custom organization middleware
- GraphQL context-based permissions
- CORS configuration for frontend

### Data Protection
- Environment variable configuration
- Secure database connections
- Input validation and sanitization
- SQL injection prevention

## 🚀 Deployment

### Production Deployment
```bash
# Set production environment variables
export DEBUG=False
export SECRET_KEY=your-production-secret-key
export ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com

# Use production database
export DB_HOST=your-production-db-host
export DB_PASSWORD=your-production-db-password

# Deploy with Docker
docker-compose -f docker-compose.prod.yml up -d
```

### Environment-specific Configuration
- Development: `DEBUG=True`, local database
- Staging: `DEBUG=False`, staging database
- Production: `DEBUG=False`, production database with SSL

## 📚 Additional Resources

- [API Documentation](./API_DOCUMENTATION.md)
- [Database Setup Guide](./DATABASE_SETUP.md)
- [GraphQL Mutations Guide](./GRAPHQL_MUTATIONS_GUIDE.md)
- [Docker Configuration](./docker-compose.yml)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.