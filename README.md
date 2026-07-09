# Mini ERP + CRM Operations Portal

A full-stack ERP + CRM application built for wholesale and distribution businesses. The application enables secure management of customers, products, inventory, and sales challans through a role-based system and RESTful APIs.

---

# Tech Stack

* **Frontend:** React, TypeScript, Vite
* **Backend:** Node.js, Express.js, TypeScript
* **Database:** PostgreSQL
* **Authentication:** JWT (Role-Based Access Control)
* **Containerization:** Docker, Docker Compose
* **Deployment:** AWS EC2 (Ubuntu)

---

# Features

* JWT-based authentication
* Role-based access (Admin, Sales, Warehouse, Accounts)
* Customer CRM management with follow-up tracking
* Product management
* Inventory and stock movement tracking
* Sales Challan management (Draft, Confirmed, Cancelled)
* Search, validation, and pagination
* RESTful API architecture
* Dockerized deployment

---

# Architecture

The application follows a standard three-tier architecture.

```text
React Frontend
      │
 REST API (HTTP)
      │
Node.js + Express
      │
 PostgreSQL
```

### Overview

* The **React** frontend provides the user interface.
* The **Express.js** backend handles authentication, business logic, validation, and API requests.
* **PostgreSQL** stores all application data.
* **Docker Compose** manages the frontend, backend, and database services.

---

# Project Structure

```text
.
├── apps
│   ├── backend
│   └── frontend
├── docker-compose.yml
├── docker-compose.prod.yml
├── openapi.json
└── README.md
```

---

# Prerequisites

Before running the project, ensure the following are installed:

* Node.js (v18 or later)
* Docker
* Docker Compose
* Git

---

# Server Setup

The production application is deployed on an **AWS EC2 (Ubuntu)** instance.

### Server Configuration

* Ubuntu EC2 Instance
* Docker Engine
* Docker Compose
* Git

### AWS Security Group

Allow the following inbound ports:

| Port | Purpose     |
| ---- | ----------- |
| 22   | SSH         |
| 8080 | Frontend    |
| 5000 | Backend API |

---

# Environment Variables

Configuration is managed through environment variables. Sensitive information such as database credentials and JWT secrets is stored in `.env` files and is not committed to the repository.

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

# Running the Project Locally

### 1. Clone the Repository

```bash
git clone <repository-url>
cd <project-directory>
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example environment files.

```text
apps/backend/.env.example  →  apps/backend/.env
apps/frontend/.env.example →  apps/frontend/.env
```

### 4. Start the Database

```bash
docker compose up -d
```

### 5. Start the Application

```bash
npm run dev
```

### Local URLs

* **Frontend:** http://localhost:5173
* **Backend API:** http://localhost:5000/api

---

# Deploying to AWS EC2

### 1. Launch an Ubuntu EC2 Instance

Create an EC2 instance and configure the Security Group to allow ports **22**, **8080**, and **5000**.

### 2. Install Docker

```bash
sudo apt update
sudo apt install docker.io docker-compose-v2 git -y
sudo systemctl enable docker
sudo systemctl start docker
```

### 3. Clone the Repository

```bash
git clone <repository-url>
cd <project-directory>
```

### 4. Configure Environment Variables

Update the backend and frontend `.env` files with the production configuration.

### 5. Build and Run the Application

```bash
docker compose -f docker-compose.prod.yml up --build -d
```

### 6. Verify Running Containers

```bash
docker ps
```

### Production URLs

* **Frontend:** `http://<EC2_PUBLIC_IP>:8080`
* **Backend API:** `http://<EC2_PUBLIC_IP>:5000/api`

---

# API Documentation

The API documentation is provided using the **OpenAPI 3.0 (Swagger)** specification.

* **OpenAPI Specification:** `openapi.json`
* **Authentication:** JWT Bearer Token
* Includes endpoint details, request/response schemas, and API examples.

---

# Useful Docker Commands

Start services

```bash
docker compose -f docker-compose.prod.yml up -d
```

Stop services

```bash
docker compose -f docker-compose.prod.yml down
```

View logs

```bash
docker compose logs -f
```

List running containers

```bash
docker ps
```

---

# Assumptions

* PostgreSQL is used as the primary database.
* Docker Compose manages all application services.
* JWT is used for authentication and role-based authorization.
* Environment variables are configured before running the application.
* Product snapshots are stored with sales challans to preserve historical accuracy.

---



