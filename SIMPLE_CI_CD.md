# 🚀 Simplified CI/CD Pipeline

This document describes the simplified CI/CD pipeline for the Project Management System.

## 📋 Overview

The CI/CD pipeline has been simplified to focus on the essentials:
- **Basic Testing**: Backend and frontend tests
- **Simple Deployment**: Docker image building and deployment
- **Minimal Dependencies**: Reduced complexity for reliability

## 🔄 Workflows

### 1. CI Pipeline (`.github/workflows/ci.yml`)

**Triggers:**
- Push to `main` or `develop` branches
- Pull requests to `main` or `develop` branches

**Jobs:**
- **Backend Tests**: Django unit tests with PostgreSQL
- **Frontend Tests**: Build validation

**Simple Setup:**
- Uses PostgreSQL service for database tests
- Basic Python setup with uv
- Node.js setup with npm
- No complex security scanning or performance testing

### 2. CD Pipeline (`.github/workflows/cd.yml`)

**Triggers:**
- Push to `main` branch
- Manual workflow dispatch

**Jobs:**
- **Build and Push**: Docker images to GitHub Container Registry
- **Deploy to Staging**: Simple deployment notification

**Simple Setup:**
- Basic Docker build and push
- No complex deployment strategies
- Simple staging deployment

## 🐳 Docker Setup

### Simple docker-compose.yml

```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: project_management_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DB_HOST=db
      - DEBUG=True
    depends_on:
      - db

  frontend:
    build: ./frontend
    ports:
      - "3000:5173"
    depends_on:
      - backend
```

### Simple Commands

```bash
# Start all services
make up
# or
./start.sh up

# Stop all services
make down
# or
./start.sh down

# View logs
make logs
# or
./start.sh logs

# Clean up
make clean
# or
./start.sh clean
```

## 🚀 Quick Start

### 1. Start Services
```bash
# Using Makefile
make up

# Using start script
chmod +x start.sh
./start.sh up
```

### 2. Access Application
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8000
- **GraphQL**: http://localhost:8000/graphql/

### 3. Stop Services
```bash
make down
# or
./start.sh down
```

## 🔧 Development

### Backend Development
```bash
cd backend
uv sync
uv run manage.py runserver
```

### Frontend Development
```bash
cd frontend
npm install
npm run dev
```

## 📊 What Was Removed

To simplify the pipeline, the following complex features were removed:

### Removed Workflows:
- **Security Pipeline** - Complex security scanning
- **Performance Pipeline** - Load testing and performance monitoring
- **Release Pipeline** - Complex release management

### Removed Files:
- `tests/` directory - Complex performance tests
- `.lighthouserc.json` - Lighthouse configuration
- `curl-format.txt` - Performance testing utilities
- Complex docker-compose files
- Complex Makefile commands

### Simplified Features:
- **Basic Testing** - Only essential tests
- **Simple Docker** - Basic containerization
- **Minimal Dependencies** - Reduced external tools
- **Basic Deployment** - Simple staging deployment

## ✅ Benefits of Simplification

1. **Reliability**: Fewer moving parts mean fewer failures
2. **Speed**: Faster CI/CD pipeline execution
3. **Maintenance**: Easier to maintain and debug
4. **Clarity**: Clear, simple workflow that's easy to understand
5. **Focus**: Focus on core functionality rather than complex tooling

## 🚨 Troubleshooting

### Common Issues

#### CI Pipeline Fails
```bash
# Check if services are running locally
docker-compose ps

# Test backend locally
cd backend && uv run manage.py test

# Test frontend locally
cd frontend && npm run build
```

#### Docker Issues
```bash
# Clean up Docker resources
./start.sh clean

# Rebuild images
docker-compose build --no-cache

# Check logs
docker-compose logs
```

#### Database Issues
```bash
# Reset database
docker-compose down -v
docker-compose up -d db
```

## 📚 Next Steps

If you want to add complexity back:

1. **Add Security Scanning**: Start with basic dependency scanning
2. **Add Performance Testing**: Begin with simple load tests
3. **Add Release Management**: Implement basic versioning
4. **Add Monitoring**: Start with basic health checks

## 🎯 Summary

The simplified CI/CD pipeline provides:
- **Basic Testing**: Backend and frontend validation
- **Simple Deployment**: Docker-based deployment
- **Easy Setup**: One-command startup
- **Reliable Operation**: Fewer failure points
- **Clear Documentation**: Simple, understandable workflows

This approach focuses on getting a working CI/CD pipeline that runs reliably rather than having complex features that might fail.
