# EduMind

EduMind is a study assistant app with user authentication, note management, AI summaries, and quiz generation.

## Project structure

- `backend/` - Express API server with MongoDB and Groq AI integration
- `frontend/` - React application built with Create React App

## Setup

### Backend

1. Go to `backend/`
2. Install packages: `npm install`
3. Copy `.env.example` to `.env`
4. Set your values:
   - `MONGODB_URI` - MongoDB connection string
   - `JWT_SECRET` - JSON Web Token secret
   - `GROQ_API_KEY` - Groq API key for AI calls
   - `CLIENT_URL` - frontend URL, usually `http://localhost:3000`
5. Start server: `npm run dev`

### Frontend

1. Go to `frontend/`
2. Install packages: `npm install`
3. Start app: `npm start`

### Running both

- Backend: `cd backend && npm run dev`
- Frontend: `cd frontend && npm start`

The frontend proxy is configured to `http://localhost:5000`.

## Notes

- The frontend now uses `src/` entry points and a working React Router layout.
- The backend requires a valid `GROQ_API_KEY` and MongoDB access.
- If MongoDB is unavailable, the backend will not start.
