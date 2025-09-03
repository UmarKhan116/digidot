# DigiDot Monolith Setup Guide

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- MongoDB (local or cloud instance)

## Quick Setup

1. **Install all dependencies:**
   ```bash
   npm run install:all
   ```

2. **Set up environment variables:**
   ```bash
   # Copy the example environment file
   cp backend/env.example backend/.env
   
   # Edit the .env file and update the MongoDB connection string
   # Replace the dummy connection string with your actual MongoDB URI
   ```

3. **Start the development servers:**
   ```bash
   npm run dev
   ```

## Manual Setup (if needed)

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Backend Setup
```bash
cd backend
npm install
npm run start:dev
```

## Environment Configuration

### Backend Environment Variables (`backend/.env`)

```env
# MongoDB Connection String
# Replace with your actual MongoDB connection string
MONGODB_URI=mongodb://localhost:27017/digidot

# Server Configuration
PORT=3000

# JWT Secret (for authentication if needed)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Environment
NODE_ENV=development
```

### MongoDB Connection Options

1. **Local MongoDB:**
   - Install MongoDB locally
   - Use: `mongodb://localhost:27017/digidot`

2. **MongoDB Atlas (Cloud):**
   - Create a free cluster at https://cloud.mongodb.com
   - Use the connection string provided by Atlas

3. **Docker MongoDB:**
   ```bash
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

## Available Scripts

### Root Level
- `npm run dev` - Start both frontend and backend
- `npm run dev:frontend` - Start only frontend
- `npm run dev:backend` - Start only backend
- `npm run build` - Build both applications
- `npm run install:all` - Install all dependencies

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Backend
- `npm run start:dev` - Start with hot reload
- `npm run build` - Build for production
- `npm run start:prod` - Start production server

## API Endpoints

### Health Check
- `GET /api/health` - Health status

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create a new user
- `GET /api/users/:id` - Get user by ID
- `DELETE /api/users/:id` - Delete user

## Frontend Features

- Modern React 18 with TypeScript
- Tailwind CSS for styling
- Vite for fast development
- Axios for API calls
- Responsive design
- Form validation
- Error handling

## Backend Features

- NestJS framework
- MongoDB with Mongoose
- TypeScript
- Input validation
- Error handling
- CORS enabled
- Environment configuration

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error:**
   - Ensure MongoDB is running
   - Check connection string in `.env`
   - Verify network connectivity

2. **Port Already in Use:**
   - Change PORT in `.env` file
   - Kill processes using the ports

3. **CORS Issues:**
   - Backend is configured for `http://localhost:5173`
   - Update CORS settings if using different frontend URL

4. **Build Errors:**
   - Clear node_modules and reinstall
   - Check TypeScript configuration
   - Verify all dependencies are installed

## Development Workflow

1. Start both servers: `npm run dev`
2. Frontend runs on: http://localhost:5173
3. Backend runs on: http://localhost:8080
4. API endpoints are prefixed with `/api`
5. Frontend proxies API calls to backend automatically

## Production Deployment

1. Build both applications: `npm run build`
2. Set NODE_ENV=production
3. Configure production MongoDB connection
4. Set up proper environment variables
5. Deploy backend to your server
6. Serve frontend build files 