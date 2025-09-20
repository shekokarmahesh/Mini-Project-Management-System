# Project Management System - Docker Management

.PHONY: help build up down restart logs shell migrate superuser test clean

# Default target
help:
	@echo "Project Management System - Docker Commands"
	@echo ""
	@echo "Available commands:"
	@echo "  build          Build all Docker images"
	@echo "  up             Start all services"
	@echo "  up-dev         Start development services"
	@echo "  up-prod        Start production services"
	@echo "  down           Stop all services"
	@echo "  restart        Restart all services"
	@echo "  logs           View logs for all services"
	@echo "  logs-backend   View backend logs"
	@echo "  logs-frontend  View frontend logs"
	@echo "  shell          Open Django shell"
	@echo "  migrate        Run database migrations"
	@echo "  superuser      Create Django superuser"
	@echo "  test           Run tests"
	@echo "  clean          Clean up Docker resources"
	@echo "  status         Show service status"

# Build all images
build:
	docker-compose -f docker-compose.full.yml build

# Start all services
up:
	docker-compose -f docker-compose.full.yml up -d

# Start development services
up-dev:
	docker-compose -f docker-compose.full.yml --profile dev up -d

# Start production services
up-prod:
	docker-compose -f docker-compose.prod.yml up -d

# Stop all services
down:
	docker-compose -f docker-compose.full.yml down

# Restart all services
restart:
	docker-compose -f docker-compose.full.yml restart

# View logs
logs:
	docker-compose -f docker-compose.full.yml logs -f

# View backend logs
logs-backend:
	docker-compose -f docker-compose.full.yml logs -f backend

# View frontend logs
logs-frontend:
	docker-compose -f docker-compose.full.yml logs -f frontend

# Open Django shell
shell:
	docker-compose -f docker-compose.full.yml exec backend uv run manage.py shell

# Run migrations
migrate:
	docker-compose -f docker-compose.full.yml exec backend uv run manage.py migrate

# Create superuser
superuser:
	docker-compose -f docker-compose.full.yml exec backend uv run manage.py createsuperuser

# Run tests
test:
	docker-compose -f docker-compose.full.yml exec backend uv run pytest

# Show service status
status:
	docker-compose -f docker-compose.full.yml ps

# Clean up Docker resources
clean:
	docker-compose -f docker-compose.full.yml down -v --remove-orphans
	docker system prune -f

# Individual service commands
backend-up:
	cd backend && docker-compose up -d

backend-down:
	cd backend && docker-compose down

frontend-up:
	cd frontend && docker-compose up -d

frontend-down:
	cd frontend && docker-compose down

# Development commands
dev-backend:
	cd backend && docker-compose up

dev-frontend:
	cd frontend && docker-compose --profile dev up

# Production commands
prod-up:
	docker-compose -f docker-compose.prod.yml up -d

prod-down:
	docker-compose -f docker-compose.prod.yml down

# Database commands
db-shell:
	docker-compose -f docker-compose.full.yml exec db psql -U postgres -d project_management_db

db-backup:
	docker-compose -f docker-compose.full.yml exec db pg_dump -U postgres project_management_db > backup.sql

db-restore:
	docker-compose -f docker-compose.full.yml exec -T db psql -U postgres project_management_db < backup.sql

# Health checks
health:
	docker-compose -f docker-compose.full.yml ps
	docker-compose -f docker-compose.full.yml exec backend curl -f http://localhost:8000/ || echo "Backend health check failed"
	docker-compose -f docker-compose.full.yml exec frontend curl -f http://localhost/health || echo "Frontend health check failed"
