# Fullstack App with React, Express, and MongoDB

A complete fullstack application using Docker Compose with hot reload for development.

## Project Structure

```
my-fullstack-app/
├── docker-compose.yml
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── public/
│   │   ├── index.html
│   │   └── manifest.json
│   └── src/
│       ├── App.js
│       ├── App.css
│       └── index.js
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
└── README.md
```

## Quick Start

### 1. Build and Start All Services

```bash
# Build and start all containers
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

### 2. Access Your Application

- **React App**: http://localhost:3000
- **Express API**: http://localhost:5001
- **MongoDB**: localhost:27017 (admin/password123)

### 3. Stop the Application

```bash
# Stop all containers
docker-compose down

# Stop and remove volumes (including MongoDB data)
docker-compose down -v
```

## Features

- ✅ **Hot Reload**: Both frontend and backend automatically reload on file changes
- ✅ **MongoDB**: Persistent database with authentication
- ✅ **Docker Networking**: Services communicate via internal network
- ✅ **Volume Mounting**: Local development with containerized dependencies
- ✅ **Health Checks**: API endpoints to monitor service status

## Development Workflow

### Frontend Development
- Edit files in `frontend/src/` - changes appear immediately
- React hot reload is enabled with polling for Docker compatibility

### Backend Development
- Edit files in `backend/` - nodemon automatically restarts the server
- API changes are reflected immediately

### Database
- MongoDB data persists between container restarts
- Connect with MongoDB Compass: `mongodb://admin:password123@localhost:27017`

## Useful Commands

```bash
# View logs for all containers
docker-compose logs -f

# View logs for specific service
docker-compose logs -f frontend
docker-compose logs -f backend
docker-compose logs -f mongodb

# Restart a specific service
docker-compose restart backend

# Execute commands in running container
docker-compose exec mongodb mongosh
docker-compose exec backend sh
docker-compose exec frontend sh

# Check container status
docker-compose ps

# Rebuild and restart a specific service
docker-compose up --build backend
```

## API Endpoints

- `GET /` - Hello World message
- `GET /api/hello` - API greeting with timestamp
- `GET /api/health` - Service health status including MongoDB connection

## Troubleshooting

### Hot Reload Issues
If hot reload stops working:
```bash
# Restart the frontend container
docker-compose restart frontend
```

### MongoDB Connection Issues
Check if MongoDB is running:
```bash
docker-compose logs mongodb
```

### Port Conflicts
If ports 3000, 5000, or 27017 are already in use, modify the `docker-compose.yml` file to use different ports.

## Production Considerations

For production deployment:
1. Remove volume mounts for source code
2. Use production builds for frontend
3. Set proper environment variables
4. Configure MongoDB authentication and security
5. Use reverse proxy (nginx) for frontend serving

## Dependencies

- **Frontend**: React 18, React Scripts 5
- **Backend**: Express 4, Mongoose 7, CORS
- **Database**: MongoDB 7
- **Development**: Nodemon for backend hot reload
