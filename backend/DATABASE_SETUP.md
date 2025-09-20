# PostgreSQL Database Setup Guide

## 🗄️ **PostgreSQL URL Configuration**

### **Current Database Information:**
- **Container Name**: `project_management_db`
- **Image**: `postgres:15`
- **Status**: ✅ Running and Healthy
- **Port**: `5432` (mapped to localhost:5432)

### **Database Connection Details:**
- **Host**: `localhost` (for local access) or `db` (for Docker internal)
- **Port**: `5432`
- **Database**: `project_management_db`
- **Username**: `postgres`
- **Password**: `password`

## 🔗 **PostgreSQL URL Formats**

### **For Local Development:**
```
postgresql://postgres:password@localhost:5432/project_management_db
```

### **For Docker Internal Communication:**
```
postgresql://postgres:password@db:5432/project_management_db
```

### **For Production (example):**
```
postgresql://username:password@your-production-host:5432/project_management_db
```

## ⚙️ **Environment Variable Configuration**

### **Option 1: Using DATABASE_URL (Recommended)**
Add to your `.env` file:
```bash
DATABASE_URL=postgresql://postgres:password@localhost:5432/project_management_db
```

### **Option 2: Using Individual Variables**
```bash
DB_NAME=project_management_db
DB_USER=postgres
DB_PASSWORD=password
DB_HOST=localhost
DB_PORT=5432
```

## 🚀 **Quick Start Commands**

### **1. Start PostgreSQL Database:**
```bash
docker-compose up db -d
```

### **2. Check Database Status:**
```bash
docker-compose ps
```

### **3. Test Database Connection:**
```bash
uv run manage.py migrate --plan
```

### **4. Run Django Server:**
```bash
uv run manage.py runserver
```

## 🔧 **Database Management Commands**

### **Connect to PostgreSQL:**
```bash
# Using Docker
docker-compose exec db psql -U postgres -d project_management_db

# Using local client (if installed)
psql -h localhost -U postgres -d project_management_db
```

### **Reset Database:**
```bash
# Stop and remove volumes
docker-compose down -v

# Start fresh
docker-compose up db -d
uv run manage.py migrate
```

### **View Database Logs:**
```bash
docker-compose logs db
```

## 📊 **Database Schema**

### **Current Models:**
- **organizations_organization** - Organization data
- **projects_project** - Project data
- **tasks_task** - Task data
- **tasks_taskcomment** - Task comments

### **Check Tables:**
```bash
# Connect to database and list tables
docker-compose exec db psql -U postgres -d project_management_db -c "\dt"
```

## 🛠️ **Troubleshooting**

### **Connection Issues:**
1. **Check if PostgreSQL is running:**
   ```bash
   docker-compose ps
   ```

2. **Check database logs:**
   ```bash
   docker-compose logs db
   ```

3. **Test connection:**
   ```bash
   uv run manage.py check
   ```

### **Port Conflicts:**
If port 5432 is already in use:
```bash
# Check what's using the port
netstat -tulpn | grep :5432

# Change port in docker-compose.yml if needed
```

### **Permission Issues:**
```bash
# Fix file permissions
sudo chown -R $USER:$USER .

# Rebuild containers
docker-compose down
docker-compose up --build
```

## 🔒 **Security Notes**

- **Development**: Using `trust` authentication method
- **Production**: Change password and use proper authentication
- **Environment Variables**: Keep sensitive data in `.env` file (gitignored)

## 📝 **Environment File Example**

```bash
# Database Configuration
DATABASE_URL=postgresql://postgres:password@localhost:5432/project_management_db

# Alternative individual settings
DB_NAME=project_management_db
DB_USER=postgres
DB_PASSWORD=password
DB_HOST=localhost
DB_PORT=5432

# Django Configuration
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1,0.0.0.0
```

## ✅ **Verification Checklist**

- [ ] PostgreSQL container is running (`docker-compose ps`)
- [ ] Database is healthy (status shows "healthy")
- [ ] Django can connect (`uv run manage.py check`)
- [ ] Migrations are applied (`uv run manage.py migrate --plan`)
- [ ] Environment variables are set correctly
- [ ] Django server starts without errors (`uv run manage.py runserver`)

Your PostgreSQL database is now properly configured and ready for development! 🚀
