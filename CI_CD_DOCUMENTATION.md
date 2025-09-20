# 🚀 CI/CD Pipeline Documentation

This document provides comprehensive documentation for the Project Management System's CI/CD pipeline using GitHub Actions.

## 📋 Table of Contents

- [Overview](#-overview)
- [Pipeline Architecture](#-pipeline-architecture)
- [Workflows](#-workflows)
- [Security Pipeline](#-security-pipeline)
- [Performance Testing](#-performance-testing)
- [Release Management](#-release-management)
- [Environment Configuration](#-environment-configuration)
- [Monitoring and Alerting](#-monitoring-and-alerting)
- [Troubleshooting](#-troubleshooting)

## 🎯 Overview

The CI/CD pipeline is designed to ensure code quality, security, and performance while automating the deployment process. It consists of multiple workflows that run on different triggers and environments.

### Key Features
- **Automated Testing**: Unit, integration, and performance tests
- **Security Scanning**: SAST, DAST, dependency scanning, and container security
- **Performance Monitoring**: Load testing, stress testing, and regression testing
- **Automated Deployment**: Staging and production deployments
- **Release Management**: Automated versioning and release creation
- **Quality Gates**: Multiple quality checks before deployment

## 🏗️ Pipeline Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Code Push     │    │   Pull Request  │    │   Tag Release   │
│                 │    │                 │    │                 │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          ▼                      ▼                      ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   CI Pipeline   │    │   PR Pipeline   │    │ Release Pipeline│
│                 │    │                 │    │                 │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          ▼                      ▼                      ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Security Scan   │    │   Code Review   │    │   Build Images  │
│ Performance Test│    │   Quality Gate  │    │   Deploy Prod   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🔄 Workflows

### 1. CI Pipeline (`.github/workflows/ci.yml`)

**Triggers:**
- Push to `main` or `develop` branches
- Pull requests to `main` or `develop` branches

**Jobs:**
- **Backend Tests**: Python unit tests, linting, type checking
- **Frontend Tests**: JavaScript tests, linting, type checking, build
- **Security Scan**: Trivy vulnerability scanning
- **Docker Build**: Build and test Docker images
- **Integration Tests**: Full-stack integration testing
- **Performance Tests**: Basic performance validation

**Quality Gates:**
- All tests must pass
- Code coverage > 80%
- No critical security vulnerabilities
- Docker images build successfully
- Integration tests pass

### 2. CD Pipeline (`.github/workflows/cd.yml`)

**Triggers:**
- Push to `main` branch
- Tag push (e.g., `v1.0.0`)
- Manual workflow dispatch

**Jobs:**
- **Build and Push**: Build production Docker images
- **Deploy Staging**: Deploy to staging environment
- **Deploy Production**: Deploy to production environment
- **Rollback**: Manual rollback capability

**Deployment Strategy:**
- **Staging**: Automatic deployment on `main` branch
- **Production**: Deployment on tag creation
- **Rollback**: Manual trigger for emergency rollbacks

### 3. Security Pipeline (`.github/workflows/security.yml`)

**Triggers:**
- Push to `main` or `develop` branches
- Pull requests to `main` or `develop` branches
- Weekly schedule (Mondays at 2 AM)
- Manual trigger

**Jobs:**
- **Dependency Scan**: Python and npm dependency scanning
- **CodeQL Analysis**: Static code analysis
- **Docker Security**: Container vulnerability scanning
- **Secrets Scan**: TruffleHog secrets detection
- **SAST**: Semgrep static analysis
- **License Check**: License compliance verification
- **Security Notification**: Alert on security issues

**Security Tools:**
- **Safety**: Python dependency scanning
- **npm audit**: JavaScript dependency scanning
- **Trivy**: Container vulnerability scanning
- **TruffleHog**: Secrets detection
- **Semgrep**: Static analysis
- **CodeQL**: GitHub's code analysis

### 4. Performance Pipeline (`.github/workflows/performance.yml`)

**Triggers:**
- Push to `main` branch
- Pull requests to `main` branch
- Weekly schedule (Sundays at 6 AM)
- Manual trigger

**Jobs:**
- **Load Testing**: k6 load testing
- **Stress Testing**: High-load stress testing
- **Regression Testing**: Performance regression detection
- **Lighthouse Testing**: Frontend performance testing
- **Database Performance**: Database query performance
- **Performance Report**: Comprehensive performance reporting

**Performance Metrics:**
- **Response Time**: API response times
- **Throughput**: Requests per second
- **Error Rate**: Failed request percentage
- **Resource Usage**: CPU, memory, database usage
- **Lighthouse Scores**: Performance, accessibility, SEO

### 5. Release Pipeline (`.github/workflows/release.yml`)

**Triggers:**
- Tag push (e.g., `v1.0.0`)
- Manual workflow dispatch

**Jobs:**
- **Validate Release**: Version format validation
- **Test Suite**: Full test suite execution
- **Build Release**: Production image building
- **Create Release**: GitHub release creation
- **Deploy Staging**: Prerelease staging deployment
- **Deploy Production**: Production deployment
- **Create Tag**: Manual tag creation

**Release Process:**
1. **Validation**: Version format and tag existence
2. **Testing**: Full test suite execution
3. **Building**: Production Docker images
4. **Release**: GitHub release creation with changelog
5. **Deployment**: Staging (prerelease) or production deployment

## 🔒 Security Pipeline

### Security Scanning

#### Dependency Scanning
```yaml
# Python dependencies
- name: Run safety check
  run: uv run safety check --json --output safety-report.json

# JavaScript dependencies  
- name: Run npm audit
  run: npm audit --json > audit-report.json
```

#### Container Security
```yaml
# Trivy vulnerability scanning
- name: Run Trivy vulnerability scanner
  uses: aquasecurity/trivy-action@master
  with:
    image-ref: 'backend:security-scan'
    format: 'sarif'
    output: 'trivy-results.sarif'
```

#### Static Analysis
```yaml
# CodeQL analysis
- name: Initialize CodeQL
  uses: github/codeql-action/init@v2
  with:
    languages: ${{ matrix.language }}

# Semgrep analysis
- name: Run Semgrep
  uses: returntocorp/semgrep-action@v1
  with:
    config: >-
      p/security-audit
      p/owasp-top-ten
      p/python
      p/javascript
```

#### Secrets Detection
```yaml
# TruffleHog secrets scanning
- name: Run TruffleHog
  uses: trufflesecurity/trufflehog@main
  with:
    path: ./
    base: main
    head: HEAD
    extra_args: --debug --only-verified
```

### Security Thresholds
- **Critical Vulnerabilities**: 0 allowed
- **High Vulnerabilities**: 0 allowed
- **Medium Vulnerabilities**: < 5 allowed
- **Low Vulnerabilities**: < 10 allowed
- **Secrets**: 0 allowed
- **License Issues**: 0 allowed

## 📊 Performance Testing

### Load Testing (k6)

#### Load Test Configuration
```javascript
export const options = {
  stages: [
    { duration: '2m', target: 10 },  // Ramp up to 10 users
    { duration: '5m', target: 10 }, // Stay at 10 users
    { duration: '2m', target: 20 }, // Ramp up to 20 users
    { duration: '5m', target: 20 }, // Stay at 20 users
    { duration: '2m', target: 0 },  // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% < 500ms
    http_req_failed: ['rate<0.1'],   // Error rate < 10%
  },
};
```

#### Performance Baselines
- **Homepage**: < 200ms
- **GraphQL Simple**: < 300ms
- **GraphQL Complex**: < 500ms
- **REST API**: < 400ms
- **WebSocket**: < 100ms

### Stress Testing
- **Peak Users**: 100 concurrent users
- **Duration**: 15 minutes
- **Error Threshold**: < 20%
- **Response Time**: < 2 seconds

### Regression Testing
- **Baseline Comparison**: Compare against previous versions
- **Performance Degradation**: Alert on > 10% degradation
- **Memory Usage**: Monitor memory leaks
- **Database Performance**: Query optimization validation

## 🚀 Release Management

### Versioning Strategy
- **Semantic Versioning**: `MAJOR.MINOR.PATCH`
- **Prereleases**: `v1.0.0-beta.1`, `v1.0.0-rc.1`
- **Release Tags**: `v1.0.0`, `v1.1.0`

### Release Process

#### 1. Create Release
```bash
# Create and push tag
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin v1.0.0
```

#### 2. Automated Release
- **Validation**: Version format and tag existence
- **Testing**: Full test suite execution
- **Building**: Production Docker images
- **Release**: GitHub release creation
- **Deployment**: Production deployment

#### 3. Release Notes
- **Changelog**: Automated changelog generation
- **Docker Images**: Image tags and digests
- **Quick Start**: Docker commands for users
- **Documentation**: Links to documentation

### Release Environments

#### Staging
- **Trigger**: Prerelease tags (`v1.0.0-beta.1`)
- **URL**: `https://staging.projectmanagement.com`
- **Purpose**: Testing and validation
- **Retention**: 7 days

#### Production
- **Trigger**: Release tags (`v1.0.0`)
- **URL**: `https://projectmanagement.com`
- **Purpose**: Live production environment
- **Retention**: Permanent

## ⚙️ Environment Configuration

### Required Secrets

#### GitHub Secrets
```yaml
# Container Registry
GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}

# Slack Notifications
SLACK_WEBHOOK: ${{ secrets.SLACK_WEBHOOK }}

# Deployment
DEPLOY_KEY: ${{ secrets.DEPLOY_KEY }}
PRODUCTION_URL: ${{ secrets.PRODUCTION_URL }}
STAGING_URL: ${{ secrets.STAGING_URL }}
```

#### Environment Variables
```yaml
# Docker Configuration
REGISTRY: ghcr.io
IMAGE_NAME: ${{ github.repository }}

# Database Configuration
DB_HOST: localhost
DB_NAME: test_db
DB_USER: postgres
DB_PASSWORD: postgres

# Redis Configuration
REDIS_URL: redis://localhost:6379/0
```

### Environment-Specific Configuration

#### Development
- **Debug Mode**: Enabled
- **Test Database**: SQLite
- **Logging**: Verbose
- **Caching**: Disabled

#### Staging
- **Debug Mode**: Disabled
- **Database**: PostgreSQL
- **Logging**: Standard
- **Caching**: Enabled

#### Production
- **Debug Mode**: Disabled
- **Database**: PostgreSQL with SSL
- **Logging**: Minimal
- **Caching**: Full caching
- **Monitoring**: Full monitoring

## 📈 Monitoring and Alerting

### Pipeline Monitoring

#### Success Metrics
- **Build Success Rate**: > 95%
- **Test Pass Rate**: > 98%
- **Deployment Success**: > 99%
- **Security Scan Pass**: > 95%

#### Performance Metrics
- **Build Time**: < 10 minutes
- **Test Execution**: < 5 minutes
- **Deployment Time**: < 5 minutes
- **Security Scan**: < 3 minutes

### Alerting

#### Slack Notifications
```yaml
# Deployment notifications
- name: Notify deployment
  uses: 8398a7/action-slack@v3
  with:
    status: ${{ job.status }}
    channel: '#deployments'
    webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

#### Email Notifications
- **Security Issues**: Immediate email alerts
- **Deployment Failures**: Email notifications
- **Performance Degradation**: Daily summaries

### Dashboards

#### GitHub Actions
- **Workflow Runs**: Success/failure rates
- **Build Times**: Performance trends
- **Test Results**: Coverage and pass rates

#### External Monitoring
- **Uptime Monitoring**: Service availability
- **Performance Monitoring**: Response times
- **Error Tracking**: Error rates and types

## 🚨 Troubleshooting

### Common Issues

#### Build Failures
```bash
# Check build logs
gh run view --log

# Restart failed workflow
gh run rerun <run-id>

# Check Docker build
docker build -t test ./backend
```

#### Test Failures
```bash
# Run tests locally
cd backend && uv run pytest
cd frontend && npm test

# Check test coverage
uv run pytest --cov=.

# Debug specific test
uv run pytest tests/test_specific.py -v
```

#### Security Scan Failures
```bash
# Check security reports
gh run view --log | grep -A 10 "security"

# Run security scan locally
docker run --rm -v $(pwd):/app aquasec/trivy fs /app

# Check dependencies
cd backend && uv run safety check
cd frontend && npm audit
```

#### Performance Test Failures
```bash
# Run performance tests locally
k6 run tests/performance/load-test.js

# Check performance baselines
grep "baseline" tests/performance/regression-test.js

# Monitor resource usage
docker stats
```

### Debug Commands

#### GitHub CLI
```bash
# View workflow runs
gh run list

# View specific run
gh run view <run-id>

# Download artifacts
gh run download <run-id>

# Rerun workflow
gh run rerun <run-id>
```

#### Docker Commands
```bash
# Build images locally
docker-compose -f docker-compose.full.yml build

# Run tests locally
docker-compose -f docker-compose.full.yml up -d
docker-compose -f docker-compose.full.yml exec backend uv run pytest

# Check logs
docker-compose -f docker-compose.full.yml logs
```

#### Performance Testing
```bash
# Install k6
curl https://github.com/grafana/k6/releases/download/v0.47.0/k6-v0.47.0-linux-amd64.tar.gz | tar xvz

# Run load test
k6 run tests/performance/load-test.js

# Run stress test
k6 run tests/performance/stress-test.js
```

### Recovery Procedures

#### Failed Deployment
1. **Check Logs**: Review deployment logs
2. **Rollback**: Use rollback workflow
3. **Investigate**: Identify root cause
4. **Fix**: Implement fix
5. **Redeploy**: Deploy fixed version

#### Security Issues
1. **Assess**: Evaluate security impact
2. **Contain**: Isolate affected systems
3. **Fix**: Implement security fix
4. **Test**: Verify fix effectiveness
5. **Deploy**: Deploy security update

#### Performance Degradation
1. **Monitor**: Check performance metrics
2. **Identify**: Find performance bottleneck
3. **Optimize**: Implement performance improvements
4. **Test**: Validate performance improvements
5. **Deploy**: Deploy optimized version

## 📚 Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [k6 Performance Testing](https://k6.io/docs/)
- [Trivy Security Scanning](https://trivy.dev/)
- [Semgrep Static Analysis](https://semgrep.dev/)
- [Docker Security Best Practices](https://docs.docker.com/develop/security-best-practices/)

## 🆘 Support

For CI/CD pipeline issues:
1. Check the [Troubleshooting](#-troubleshooting) section
2. Review GitHub Actions logs
3. Check security scan results
4. Verify environment configuration
5. Contact the DevOps team

---

**Happy CI/CD! 🚀**
