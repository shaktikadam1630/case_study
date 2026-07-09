# Deployment Guide

## Backend
- Set `PORT`, `JWT_SECRET`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`.
- Deploy to Render, Railway, or Fly.io.
- Expose the backend at `/api`.

## Frontend
- Set `VITE_API_BASE_URL` to the deployed backend API URL.
- Deploy to Vercel or Netlify.

## Database
- Use a managed MySQL provider or a MySQL instance on a cloud VM.
- Run schema creation and seed data before connecting the app.

## AWS Bonus Option
- Backend: EC2 or ECS
- Database: RDS MySQL
- Frontend: S3 + CloudFront

## Docker Workflow
- Use `docker-compose.prod.yml` to run MySQL, backend, and frontend together.
- Backend runs on port `4000` and frontend on port `8080` in the provided container setup.
- Update `VITE_API_BASE_URL` and `CORS_ORIGIN` if you deploy the frontend and backend on different hosts.
