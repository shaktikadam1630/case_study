# Mini ERP + CRM Operations Portal

Full-stack case study project for a wholesale/distribution workflow.

## Stack
- Backend: Node.js, TypeScript, Express.js, MySQL
- Frontend: React, TypeScript, Vite
- Auth: JWT with role-based access
- Deployment: suitable for Render/Railway/Netlify/Vercel and AWS later

## Features
- Login with Admin, Sales, Warehouse, Accounts roles
- Customer CRM management with follow-ups
- Product and inventory management with stock movement log
- Sales challans with draft/confirmed/cancelled flow
- Validation, search, pagination, and clean REST APIs

## Local Setup
1. Install dependencies: `npm install`
2. Start MySQL using Docker: `docker compose up -d`
3. Copy env files from `apps/backend/.env.example` and `apps/frontend/.env.example`
4. Run backend and frontend in separate terminals using workspace scripts
5. Backend defaults to port `5000` and reads either `DATABASE_URL` or the `DB_*` variables

## Docker Production Run
1. Build and start the full stack: `docker compose -f docker-compose.prod.yml up --build`
2. Open the frontend at `http://localhost:8080`
3. The backend API will be available at `http://localhost:5000`

## Deployment Notes
- Backend can run on Render, Railway, or Fly.io
- Frontend can run on Vercel or Netlify
- Database can run on Supabase, Neon, or Render MySQL-compatible hosting if available
- AWS is optional as a bonus; document any final deployment choice in `docs/deployment.md`
- The provided Dockerfiles and `docker-compose.prod.yml` can also be used for container-based deployment

## Assumptions
- MySQL is used for persistence.
- JWT auth is sufficient for the first round assignment.
- Challans store product snapshots to preserve historical accuracy.
