# Mini ERP + CRM Operations Portal

A full-stack ERP + CRM application developed for managing customers, products, inventory, and sales challans for wholesale/distribution businesses.

---

## Tech Stack

* **Frontend:** React, TypeScript, Vite
* **Backend:** Node.js, TypeScript, Express.js
* **Database:** PostgreSQL
* **Authentication:** JWT with Role-Based Access Control (RBAC)
* **Deployment:** Docker, Docker Compose, AWS EC2

---

## Features

* Secure login with JWT authentication
* Role-based access (Admin, Sales, Warehouse, Accounts)
* Customer CRM management
* Product and inventory management
* Stock movement tracking
* Sales challan management (Draft, Confirmed, Cancelled)
* Search, validation, and pagination
* RESTful APIs

---

## Architecture

The application follows a three-tier architecture:

**React Frontend → Express.js Backend → PostgreSQL Database**

The frontend communicates with the backend using REST APIs. The backend handles authentication, business logic, and database operations, while PostgreSQL stores all application data. Docker Compose manages all services.

---

## Server Setup

The application is deployed on an **AWS EC2 (Ubuntu)** instance using **Docker Compose**.

Server configuration:

* Ubuntu EC2 instance
* Docker installed
* Docker Compose installed
* Git installed

AWS Security Group allows the following inbound ports:

* **22** – SSH
* **8080** – Frontend
* **5000** – Backend API

---

## Environment Variables

Environment variables are stored in separate `.env` files and are not hardcoded into the application.

### Backend (`apps/backend/.env`)

```env
PORT=5000
DATABASE_URL=postgres://erp_user:erp_pass@postgres:5432/erp_crm
JWT_SECRET=your_secret_key
CORS_ORIGIN=http://<EC2_PUBLIC_IP>:8080
```

### Frontend (`apps/frontend/.env`)

```env
VITE_API_BASE_URL=http://<EC2_PUBLIC_IP>:5000/api
```

---

## Running the Project Locally

1. Clone the repository.
2. Install dependencies.

```bash
npm install
```

3. Create `.env` files from `.env.example`.
4. Start the database.

```bash
docker compose up -d
```

5. Start the application.

```bash
npm run dev
```

Application URLs:

* Frontend: `http://localhost:5173`
* Backend: `http://localhost:5000/api`

---

## Deploying the Project

1. Launch an Ubuntu EC2 instance.
2. Install Docker and Docker Compose.
3. Clone the repository.
4. Configure the `.env` files.
5. Start the application.

```bash
docker compose -f docker-compose.prod.yml up --build -d
```

Application URLs:

* Frontend: `http://<EC2_PUBLIC_IP>:8080`
* Backend: `http://<EC2_PUBLIC_IP>:5000/api`

---

## Assumptions

* PostgreSQL is used as the primary database.
* Docker Compose manages all application services.
* JWT provides secure authentication and role-based authorization.
* Environment variables are configured before deployment.
* Sales challans store product snapshots to preserve historical records.
