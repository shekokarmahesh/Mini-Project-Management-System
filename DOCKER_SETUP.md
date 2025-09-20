# 🐳 Docker Setup Guide - Project Management System

This guide provides comprehensive instructions for dockerizing and running the Project Management System using Docker containers.

## 📋 Table of Contents

- [Overview](#-overview)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Frontend Docker Setup](#-frontend-docker-setup)
- [Backend Docker Setup](#-backend-docker-setup)
- [Full Stack Setup](#-full-stack-setup)
- [Development vs Production](#-development-vs-production)
- [Environment Configuration](#-environment-configuration)
- [Troubleshooting](#-troubleshooting)
- [Advanced Configuration](#-advanced-configuration)

## 🎯 Overview

The Project Management System is dockerized with separate containers for:
- **Frontend**: React + Vite + Nginx (Port 3000)
- **Backend**: Django + Daphne + PostgreSQL + Redis (Port 8000)
- **Database**: PostgreSQL (Port 5432)
- **Cache**: Redis (Port 6379)

## ✅ Prerequisites

- Docker Desktop (v20.10+)
- Docker Compose (v2.0+)
- Git
- At least 4GB RAM available for Docker

### Verify Installation
```bash
docker --version
docker-compose --version
```

## 🚀 Quick Start

### Option 1: Full Stack (Recommended)
```bash
# Clone the repository
git clone <repository-url>
cd task_management

# Start all services
docker-compose -f docker-compose.full.yml up -d

# Check status
docker-compose -f docker-compose.full.yml ps
```

### Option 2: Individual Services
```bash
# Start backend only
cd backend
docker-compose up -d

# Start frontend only (in another terminal)
cd frontend
docker-compose up -d
```

## 🎨 Frontend Docker Setup

### Structure
```
frontend/
├── Dockerfile              # Production build
├── Dockerfile.dev          # Development build
├── docker-compose.yml      # Frontend services
├── nginx.conf              # Nginx configuration
└── .dockerignore           # Docker ignore file
```

### Services

#### Production Frontend
```bash
cd frontend
docker-compose up frontend -d
```
- **URL**: http://localhost:3000
- **Build**: Multi-stage with Nginx
- **Features**: Gzip compression, static file caching, security headers

#### Development Frontend
```bash
cd frontend
docker-compose --profile dev up frontend-dev -d
```
- **URL**: http://localhost:3001
- **Features**: Hot reload, volume mounting, development server

### Frontend Commands
```bash
# Build production image
docker-compose build frontend

# Run development server
docker-compose --profile dev up frontend-dev

# View logs
docker-compose logs frontend

# Stop services
docker-compose down
```

## 🔧 Backend Docker Setup

### Structure
```
backend/
├── Dockerfile              # Development build
├── Dockerfile.prod         # Production build
├── docker-compose.yml      # Backend services
└── .dockerignore           # Docker ignore file
```

### Services

#### Development Backend
```bash
cd backend
docker-compose up -d
```
- **URL**: http://localhost:8000
- **Database**: PostgreSQL on port 5432
- **Redis**: Redis on port 6379
- **Features**: Hot reload, volume mounting, debug mode

#### Production Backend
```bash
cd backend
docker-compose --profile production up web-prod -d
```
- **URL**: http://localhost:8001
- **Features**: Optimized build, static files, production settings

### Backend Commands
```bash
# Start all services (dev)
docker-compose up -d

# Start production services
docker-compose --profile production up -d

# Run migrations
docker-compose exec web uv run manage.py migrate

# Create superuser
docker-compose exec web uv run manage.py createsuperuser

# View logs
docker-compose logs web

# Execute shell
docker-compose exec web uv run manage.py shell

# Stop services
docker-compose down
```

## 🌐 Full Stack Setup

### Create Full Stack Docker Compose
```yaml
# docker-compose.full.yml
version: '3.8'

services:
  # Database
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: project_management_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  # Redis
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    restart: unless-stopped

  # Backend
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      - DB_HOST=db
      - DB_NAME=project_management_db
      - DB_USER=postgres
      - DB_PASSWORD=password
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      - db
      - redis
    restart: unless-stopped

  # Frontend
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:80"
    environment:
      - VITE_API_URL=http://localhost:8000
    depends_on:
      - backend
    restart: unless-stopped

volumes:
  postgres_data:
```

### Run Full Stack
```bash
# Start all services
docker-compose -f docker-compose.full.yml up -d

# Check status
docker-compose -f docker-compose.full.yml ps

# View logs
docker-compose -f docker-compose.full.yml logs -f

# Stop all services
docker-compose -f docker-compose.full.yml down
```

## 🔄 Development vs Production

### Development Mode
- **Hot Reload**: Code changes reflect immediately
- **Debug Mode**: Detailed error messages
- **Volume Mounting**: Source code mounted into containers
- **Development Servers**: Vite dev server, Django runserver

### Production Mode
- **Optimized Builds**: Minified assets, optimized images
- **Security**: Production settings, security headers
- **Performance**: Nginx serving static files, Daphne ASGI server
- **Health Checks**: Container health monitoring

## ⚙️ Environment Configuration

### Frontend Environment Variables
```bash
# .env (frontend)
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
VITE_APP_NAME=Project Management System
```

### Backend Environment Variables
```bash
# .env (backend)
DEBUG=True
SECRET_KEY=your-secret-key
DB_HOST=db
DB_NAME=project_management_db
DB_USER=postgres
DB_PASSWORD=password
REDIS_URL=redis://redis:6379/0
ALLOWED_HOSTS=localhost,127.0.0.1
```

### Docker Environment Override
```yaml
# docker-compose.override.yml
version: '3.8'
services:
  web:
    environment:
      - DEBUG=True
      - SECRET_KEY=development-secret-key
  frontend:
    environment:
      - VITE_API_URL=http://localhost:8000
```

## 🚨 Troubleshooting

### Common Issues

#### Port Conflicts
```bash
# Check what's using ports
netstat -tulpn | grep :3000
netstat -tulpn | grep :8000
netstat -tulpn | grep :5432

# Change ports in docker-compose.yml
ports:
  - "3001:80"  # Frontend on 3001
  - "8001:8000"  # Backend on 8001
```

#### Database Connection Issues
```bash
# Check database logs
docker-compose logs db

# Test database connection
docker-compose exec web uv run manage.py dbshell

# Reset database
docker-compose down -v
docker-compose up db -d
docker-compose exec web uv run manage.py migrate
```

#### Frontend Build Issues
```bash
# Clear node_modules and rebuild
docker-compose down
docker-compose build --no-cache frontend
docker-compose up frontend

# Check build logs
docker-compose logs frontend
```

#### Backend Migration Issues
```bash
# Run migrations manually
docker-compose exec web uv run manage.py migrate

# Create superuser
docker-compose exec web uv run manage.py createsuperuser

# Check Django logs
docker-compose logs web
```

### Debug Commands
```bash
# Check container status
docker-compose ps

# View detailed logs
docker-compose logs -f [service-name]

# Execute commands in containers
docker-compose exec web bash
docker-compose exec frontend sh

# Check resource usage
docker stats

# Clean up
docker-compose down -v --remove-orphans
docker system prune -a
```

## 🔧 Advanced Configuration

### Custom Docker Networks
```yaml
# docker-compose.yml
version: '3.8'
networks:
  frontend-network:
    driver: bridge
  backend-network:
    driver: bridge

services:
  frontend:
    networks:
      - frontend-network
  backend:
    networks:
      - backend-network
```

### Resource Limits
```yaml
services:
  web:
    deploy:
      resources:
        limits:
          memory: 1G
          cpus: '0.5'
        reservations:
          memory: 512M
          cpus: '0.25'
```

### Health Checks
```yaml
services:
  web:
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
```

### Volume Management
```bash
# Create named volumes
docker volume create postgres_data
docker volume create static_volume
docker volume create media_volume

# Backup volumes
docker run --rm -v postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres_backup.tar.gz -C /data .

# Restore volumes
docker run --rm -v postgres_data:/data -v $(pwd):/backup alpine tar xzf /backup/postgres_backup.tar.gz -C /data
```

## 📊 Monitoring and Logs

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f web
docker-compose logs -f frontend

# Last 100 lines
docker-compose logs --tail=100 web
```

### Performance Monitoring
```bash
# Container stats
docker stats

# Resource usage
docker-compose top

# Health check status
docker-compose ps
```

### Log Management
```bash
# Log rotation (add to docker-compose.yml)
services:
  web:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

## 🚀 Deployment

### Production Deployment
```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Start production services
docker-compose -f docker-compose.prod.yml up -d

# Check status
docker-compose -f docker-compose.prod.yml ps
```

### CI/CD Integration
```yaml
# .github/workflows/docker.yml
name: Docker Build and Deploy
on:
  push:
    branches: [main]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build and push
        run: |
          docker-compose build
          docker-compose push
```

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Django Docker Guide](https://docs.djangoproject.com/en/stable/howto/deployment/docker/)
- [React Docker Guide](https://create-react-app.dev/docs/deployment/#docker)

## 🆘 Support

For Docker-related issues:
1. Check the [Troubleshooting](#-troubleshooting) section
2. Review Docker logs: `docker-compose logs [service-name]`
3. Verify port availability: `netstat -tulpn | grep :PORT`
4. Check Docker resources: `docker stats`
5. Clean up and restart: `docker-compose down -v && docker-compose up -d`

---

**Happy Dockerizing! 🐳**
