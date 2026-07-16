# SupportGenie AI Production Deployment Guide

## Overview
SupportGenie AI is a FastAPI backend with a Vite + React frontend. The backend exposes chat and health endpoints under /api, while the frontend is a single-page app designed for Vercel.

## Deployment Targets
- Backend: Render
- Frontend: Vercel

## Required Environment Variables
### Backend (Render)
- OPENAI_API_KEY: your OpenAI or OpenRouter key
- OPENAI_BASE_URL: https://openrouter.ai/api/v1
- OPENAI_MODEL: openai/gpt-4o-mini
- PROJECT_NAME: SupportGenie AI
- DATABASE_URL: sqlite:///./supportgenie.db or a Postgres URL
- DEBUG: False
- FRONTEND_URL: https://your-frontend-domain.vercel.app
- ALLOWED_ORIGINS: https://your-frontend-domain.vercel.app,http://localhost:5173
- RATE_LIMIT_WINDOW_SECONDS: 60
- RATE_LIMIT_MAX_REQUESTS: 20

### Frontend (Vercel)
- VITE_API_BASE_URL: https://your-render-backend-url.onrender.com/api

## Deployment Notes
- The backend health endpoint is /api/health.
- The frontend uses VITE_API_BASE_URL and falls back to /api in production builds.
- The app keeps the existing chatbot functionality intact and falls back to a local simulated mode when no live AI key is configured.

## Build Verification
- Backend import: verified with python import
- Frontend build: verified with npm run build
