# 🚀 Project Management System

A comprehensive, full-stack project management application built with modern technologies, featuring real-time collaboration, multi-tenant architecture, and enterprise-grade security.

## 👨‍💻 Author

**Mahesh Shekokar**

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Quick Start](#-quick-start)
- [Development Setup](#-development-setup)
- [Docker Deployment](#-docker-deployment)
- [API Documentation](#-api-documentation)
- [Performance Monitoring](#-performance-monitoring)
- [Security](#-security)
- [Contributing](#-contributing)
- [License](#-license)

## ✨ Features

### 🏢 Multi-Tenant Organization Management
- **Organization Isolation**: Complete data separation between organizations
- **Organization Switcher**: Easy switching between different organizations
- **Create Organizations**: Dynamic organization creation with slug validation
- **Context-Aware API**: All operations scoped to current organization

### 📊 Project Management
- **Project Dashboard**: Visual project overview with status indicators
- **Project CRUD**: Create, read, update, delete projects with validation
- **Status Tracking**: ACTIVE, COMPLETED, ON_HOLD project states
- **Due Date Management**: Calendar integration and deadline tracking
- **Progress Visualization**: Real-time progress bars and completion rates

### 📝 Task Management
- **Kanban Board**: Drag-and-drop task management interface
- **Task Status**: TODO, IN_PROGRESS, DONE workflow
- **Assignee System**: Email-based task assignment
- **Task Comments**: Real-time comment system with notifications
- **Advanced Filtering**: Search by title, description, assignee, status
- **Bulk Operations**: Mass task updates and status changes

### ⚡ Real-Time Features
- **Live Updates**: Real-time task and project updates across users
- **WebSocket Integration**: Django Channels with Redis channel layer
- **GraphQL Subscriptions**: Real-time data synchronization
- **Comment Notifications**: Instant comment updates
- **Connection Monitoring**: WebSocket health and performance tracking

### 📈 Analytics & Reporting
- **Project Statistics**: Task counts, completion rates, and metrics
- **Task Distribution**: Visual breakdown of task statuses
- **Timeline Views**: Project progress over time
- **Performance Metrics**: Response times, error rates, and system health
- **Export Functionality**: CSV export for reports and analysis

### 🔍 Advanced Search & Filtering
- **Full-Text Search**: Search across task titles and descriptions
- **Multi-Filter System**: Filter by status, assignee, date ranges
- **Debounced Input**: Performance-optimized search
- **Persistent Filters**: Filter state saved in local storage
- **URL State Management**: Shareable filter configurations

### 📊 Performance Monitoring
- **Backend Monitoring**: Request/response timing, database query tracking
- **Frontend Monitoring**: Web Vitals, API response times, memory usage
- **Real-Time Dashboard**: Live performance metrics display
- **Logs Management**: Detailed performance logs with filtering
- **Alerting System**: Performance threshold alerts and notifications

### 🔒 Security Features
- **Multi-Tenant Security**: Organization-based data isolation
- **Input Validation**: Comprehensive validation with Zod schemas
- **CORS Configuration**: Secure cross-origin resource sharing
- **SQL Injection Protection**: Django ORM security
- **XSS Prevention**: React's built-in XSS protection
- **Security Headers**: Comprehensive security headers

### 🐳 DevOps & Deployment
- **Docker Support**: Multi-stage builds for development and production
- **CI/CD Pipeline**: GitHub Actions with automated testing
- **Security Scanning**: Automated vulnerability detection
- **Performance Testing**: k6 load testing and stress testing
- **Automated Deployment**: Staging and production deployments

## 🛠️ Tech Stack

### Backend
- **Django 4.x** - Robust Python web framework
- **GraphQL** - Flexible API with Graphene-Django
- **PostgreSQL** - Production-ready relational database
- **Redis** - WebSocket channel layer and caching
- **Django Channels** - Real-time WebSocket support
- **Daphne** - ASGI server for WebSocket support

### Frontend
- **React 18** - Modern UI library with hooks
- **TypeScript** - Type-safe development
- **Apollo Client** - GraphQL client with caching
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Professional component library
- **React Hook Form** - Form handling with validation
- **Zod** - Schema validation
- **date-fns** - Date manipulation utilities

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-service orchestration
- **GitHub Actions** - CI/CD pipeline
- **k6** - Performance testing
- **Trivy** - Security scanning
- **Nginx** - Production web server

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend│    │  Django Backend │    │   PostgreSQL    │
│                 │    │                 │    │                 │
│  - Apollo Client│◄──►│  - GraphQL API  │◄──►│  - Multi-tenant │
│  - WebSocket    │    │  - WebSocket    │    │  - Data Isolation│
│  - Real-time UI│    │  - Redis Layer  │    │  - ACID Compliant│
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │
         │                       │
         ▼                       ▼
┌─────────────────┐    ┌─────────────────┐
│   Performance   │    │   Security      │
│   Monitoring    │    │   Scanning      │
│   - Web Vitals  │    │   - SAST/DAST   │
│   - API Metrics │    │   - Dependencies│
│   - Logs        │    │   - Containers  │
└─────────────────┘    └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+**
- **Python 3.13+**
- **PostgreSQL 15+**
- **Redis 7+**
- **Docker** (optional)

### 1. Clone Repository
```bash
git clone <repository-url>
cd task_management
```

### 2. Backend Setup
```bash
cd backend
pip install uv
uv sync
uv run manage.py migrate
uv run manage.py createsuperuser
uv run manage.py runserver
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Access Application
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:8000
- **GraphQL Playground**: http://localhost:8000/graphql/

## 🐳 Docker Deployment

### Quick Start with Docker
```bash
# Start all services
make up

# Or use the start script
chmod +x start.sh
./start.sh up
```

### Manual Docker Setup
```bash
# Development environment
docker-compose -f docker-compose.full.yml up -d

# Production environment
docker-compose -f docker-compose.prod.yml up -d
```

### Available Services
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8000
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## 📚 API Documentation

### GraphQL API
- **Endpoint**: `/graphql/`
- **Playground**: Available in development mode
- **Authentication**: Organization-based context headers

### REST API
- **Logs API**: `/api/logs/` - Performance logs
- **Health Check**: `/` - Service health status

### WebSocket API
- **GraphQL Subscriptions**: `ws://localhost:8000/ws/graphql/`
- **Task Updates**: `ws://localhost:8000/ws/tasks/`

For detailed API documentation, see:
- [Backend API Documentation](./backend/API_DOCUMENTATION.md)
- [Quick Reference Guide](./backend/QUICK_REFERENCE.md)

## 📊 Performance Monitoring

### Backend Monitoring
- **Request Timing**: Automatic request/response time tracking
- **Database Queries**: Query count and duration monitoring
- **GraphQL Performance**: Resolver execution time tracking
- **WebSocket Metrics**: Connection and message performance

### Frontend Monitoring
- **Web Vitals**: Core performance metrics (LCP, FID, CLS)
- **API Response Times**: GraphQL and REST API timing
- **Memory Usage**: Memory leak detection and monitoring
- **Connection Quality**: WebSocket performance metrics

### Access Monitoring
- **Performance Dashboard**: `/performance` - Real-time metrics
- **Logs Table**: Filtered performance logs with export
- **CSV Export**: Download performance data for analysis

## 🔒 Security

### Security Measures
- **Multi-Tenant Isolation**: Complete data separation
- **Input Validation**: Comprehensive validation with Zod
- **CORS Configuration**: Secure cross-origin requests
- **SQL Injection Protection**: Django ORM security
- **XSS Prevention**: React's built-in protection
- **Security Headers**: Comprehensive security headers

### Security Scanning
- **SAST**: Static Application Security Testing
- **DAST**: Dynamic Application Security Testing
- **Dependency Scanning**: Automated vulnerability detection
- **Container Security**: Docker image vulnerability scanning
- **Secrets Detection**: Automated secrets scanning

### Security Tools
- **Trivy**: Container vulnerability scanning
- **Semgrep**: Static code analysis
- **CodeQL**: GitHub's code analysis
- **TruffleHog**: Secrets detection
- **Safety**: Python dependency scanning
- **npm audit**: JavaScript dependency scanning

## 🧪 Testing

### Test Coverage
- **Backend Tests**: Django unit tests with pytest
- **Frontend Tests**: React component tests
- **Integration Tests**: Full-stack testing
- **Performance Tests**: k6 load and stress testing
- **Security Tests**: Automated security scanning

### Running Tests
```bash
# Backend tests
cd backend
uv run pytest

# Frontend tests
cd frontend
npm test

# Performance tests
k6 run tests/performance/load-test.js
```

## 📈 Performance

### Performance Features
- **Optimistic Updates**: Instant UI feedback
- **Apollo Caching**: Reduced API calls
- **Debounced Search**: Performance optimization
- **WebSocket Efficiency**: Real-time without polling
- **Database Optimization**: Efficient queries with select_related
- **Code Splitting**: Automatic code splitting

### Performance Baselines
- **Homepage**: < 200ms load time
- **GraphQL Simple**: < 300ms response time
- **GraphQL Complex**: < 500ms response time
- **REST API**: < 400ms response time
- **WebSocket**: < 100ms connection time

## 🚀 Deployment

### Production Deployment
- **Docker**: Multi-stage production builds
- **Nginx**: Production web server
- **PostgreSQL**: Production database with SSL
- **Redis**: Production cache and session store
- **Health Checks**: Service monitoring
- **Logging**: Structured logging with rotation

### CI/CD Pipeline
- **GitHub Actions**: Automated testing and deployment
- **Security Scanning**: Automated vulnerability detection
- **Performance Testing**: Load and stress testing
- **Automated Deployment**: Staging and production
- **Release Management**: Automated versioning

## 📖 Documentation

- [Backend README](./backend/README.md) - Backend setup and architecture
- [API Documentation](./backend/API_DOCUMENTATION.md) - Complete API reference
- [Quick Reference](./backend/QUICK_REFERENCE.md) - Developer cheat sheet
- [Docker Setup Guide](./DOCKER_SETUP.md) - Container deployment
- [CI/CD Documentation](./CI_CD_DOCUMENTATION.md) - Pipeline documentation

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit your changes**: `git commit -m 'Add amazing feature'`
4. **Push to the branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Guidelines
- **TypeScript**: Use TypeScript for all new code
- **Testing**: Write tests for new features
- **Documentation**: Update documentation for changes
- **Code Style**: Follow ESLint and Prettier configurations
- **Commits**: Use conventional commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2024 Mahesh Shekokar

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 🙏 Acknowledgments

- **React Team** - For the amazing React framework
- **Django Team** - For the robust Django framework
- **Apollo Team** - For the excellent GraphQL client
- **Tailwind CSS** - For the utility-first CSS framework
- **shadcn/ui** - For the beautiful component library
- **Open Source Community** - For the amazing tools and libraries

---

**Built with ❤️ by Mahesh Shekokar**

*For questions, suggestions, or contributions, please open an issue or contact the author.*
