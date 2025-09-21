#!/bin/bash

set -e

# Function to display usage
usage() {
    echo "Usage: $0 {up|down|restart|logs|clean|help}"
    echo ""
    echo "Commands:"
    echo "  up        : Start all services"
    echo "  down      : Stop all services"
    echo "  restart   : Restart all services"
    echo "  logs      : View logs for all services"
    echo "  clean     : Stop and remove all Docker containers and volumes"
    echo "  help      : Display this help message"
    exit 1
}

# Parse command line arguments
case "$1" in
    up)
        echo "Starting all services..."
        docker-compose up --build -d
        ;;
    down)
        echo "Stopping all services..."
        docker-compose down
        ;;
    restart)
        echo "Restarting all services..."
        docker-compose down
        docker-compose up --build -d
        ;;
    logs)
        echo "Viewing logs for all services (Ctrl+C to exit)..."
        docker-compose logs -f
        ;;
    clean)
        echo "Cleaning up Docker resources..."
        docker-compose down -v
        docker system prune -f
        echo "Docker resources cleaned."
        ;;
    help)
        usage
        ;;
    *)
        echo "Invalid command: $1"
        usage
        ;;
esac