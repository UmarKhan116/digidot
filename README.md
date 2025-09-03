# DigiDot Monolith

A monolithic application with React frontend and NestJS backend.

## Tech Stack

### Frontend
- React 18
- Vite
- Tailwind CSS
- TypeScript

### Backend
- NestJS
- MongoDB
- TypeScript

## Quick Start

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Set up environment variables:**
   - Copy `.env.example` to `.env` in the backend directory
   - Update the MongoDB connection string in `.env`

3. **Start development servers:**
   ```bash
   npm run dev
   ```

This will start both frontend (http://localhost:5173) and backend (http://localhost:8080) in development mode.

## Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run dev:frontend` - Start only frontend
- `npm run dev:backend` - Start only backend
- `npm run build` - Build both frontend and backend
- `npm run install:all` - Install dependencies for all packages
- `npm run start` - Start production backend server

## Project Structure

```
digidot/
├── frontend/          # React + Tailwind + Vite
├── backend/           # NestJS + MongoDB
├── package.json       # Root package.json for scripts
└── README.md
```

## Environment Variables

Backend environment variables are configured in `backend/.env`:

- `MONGODB_URI` - MongoDB connection string
- `PORT` - Backend server port (default: 3000)
- `JWT_SECRET` - JWT secret for authentication 