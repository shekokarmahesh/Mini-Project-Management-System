#!/bin/bash

# Project Management System - Quick Start Script

set -e

echo "🚀 Starting Project Management System..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi

    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi

    print_success "Docker and Docker Compose are installed"
}

# Check if .env file exists
check_env() {
    if [ ! -f .env ]; then
        print_warning ".env file not found. Creating from example..."
        cp env.example .env
        print_success "Created .env file from example"
    else
        print_success ".env file exists"
    fi
}

# Start services
start_services() {
    print_status "Building and starting services..."
    
    # Build images
    docker-compose -f docker-compose.full.yml build
    
    # Start services
    docker-compose -f docker-compose.full.yml up -d
    
    print_success "Services started successfully"
}

# Wait for services to be ready
wait_for_services() {
    print_status "Waiting for services to be ready..."
    
    # Wait for database
    print_status "Waiting for database..."
    until docker-compose -f docker-compose.full.yml exec db pg_isready -U postgres; do
        sleep 2
    done
    print_success "Database is ready"
    
    # Wait for backend
    print_status "Waiting for backend..."
    until curl -f http://localhost:8000/ > /dev/null 2>&1; do
        sleep 2
    done
    print_success "Backend is ready"
    
    # Wait for frontend
    print_status "Waiting for frontend..."
    until curl -f http://localhost:3000/health > /dev/null 2>&1; do
        sleep 2
    done
    print_success "Frontend is ready"
}

# Run migrations
run_migrations() {
    print_status "Running database migrations..."
    docker-compose -f docker-compose.full.yml exec backend uv run manage.py migrate
    print_success "Migrations completed"
}

# Create superuser if needed
create_superuser() {
    print_status "Checking for superuser..."
    if ! docker-compose -f docker-compose.full.yml exec backend uv run manage.py shell -c "from django.contrib.auth.models import User; User.objects.filter(is_superuser=True).exists()" | grep -q "True"; then
        print_warning "No superuser found. You can create one later with: make superuser"
    else
        print_success "Superuser exists"
    fi
}

# Show status
show_status() {
    print_status "Service Status:"
    docker-compose -f docker-compose.full.yml ps
    
    echo ""
    print_success "🎉 Project Management System is ready!"
    echo ""
    echo "📱 Frontend: http://localhost:3000"
    echo "🔧 Backend: http://localhost:8000"
    echo "📊 GraphQL Playground: http://localhost:8000/graphql/"
    echo "👤 Django Admin: http://localhost:8000/admin/"
    echo ""
    echo "📚 Useful commands:"
    echo "  make logs          - View logs"
    echo "  make shell         - Open Django shell"
    echo "  make superuser     - Create superuser"
    echo "  make down          - Stop services"
    echo "  make clean         - Clean up resources"
    echo ""
}

# Main execution
main() {
    echo "🐳 Project Management System - Quick Start"
    echo "=========================================="
    echo ""
    
    check_docker
    check_env
    start_services
    wait_for_services
    run_migrations
    create_superuser
    show_status
}

# Handle script arguments
case "${1:-}" in
    "dev")
        print_status "Starting in development mode..."
        docker-compose -f docker-compose.full.yml --profile dev up -d
        ;;
    "prod")
        print_status "Starting in production mode..."
        docker-compose -f docker-compose.prod.yml up -d
        ;;
    "stop")
        print_status "Stopping services..."
        docker-compose -f docker-compose.full.yml down
        ;;
    "clean")
        print_status "Cleaning up resources..."
        docker-compose -f docker-compose.full.yml down -v --remove-orphans
        docker system prune -f
        ;;
    "logs")
        docker-compose -f docker-compose.full.yml logs -f
        ;;
    *)
        main
        ;;
esac
