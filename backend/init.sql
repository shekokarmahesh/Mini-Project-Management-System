-- Initialize the project management database
CREATE DATABASE project_management_db;

-- Create a user for the application (optional, we'll use postgres for simplicity)
-- CREATE USER project_user WITH PASSWORD 'project_password';
-- GRANT ALL PRIVILEGES ON DATABASE project_management_db TO project_user;

-- Set timezone
SET timezone = 'UTC';
