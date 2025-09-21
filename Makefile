.PHONY: up down restart logs clean

# Start all services
up:
	docker-compose up --build -d

# Stop all services
down:
	docker-compose down

# Restart all services
restart: down up

# View logs for all services
logs:
	docker-compose logs -f

# Clean up Docker resources
clean:
	docker-compose down -v
	docker system prune -f