# API Documentation

This document provides a detailed overview of the API endpoints.

## Base URL

All API endpoints are prefixed with `/api`.

## Authentication

Most endpoints require authentication. The authentication is done via a JWT token provided in the `Authorization` header as a Bearer token.
`Authorization: Bearer <token>`

## Common Schemas

### Pagination Query

| Field  | Type   | Description                | Default |
| ------ | ------ | -------------------------- | ------- |
| `page` | number | The page number to retrieve. | 1       |
| `limit`| number | The number of items per page.| 10      |
|`search`| string | Search term to filter results|         |

<br/>

---

## Health Check

### GET /health

-   **Description:** Checks the health of the API.
-   **Auth:** None
-   **Response:**
    ```json
    {
      "success": true,
      "data": {
        "status": "ok"
      }
    }
    ```

<br/>

---

## Auth

### POST /auth/login

-   **Description:** Authenticates a user and returns a JWT token.
-   **Auth:** None
-   **Request Body:**
    ```json
    {
      "email": "user@example.com",
      "password": "password123"
    }
    ```
-   **Response:**
    ```json
    {
      "success": true,
      "data": {
        "token": "...",
        "user": {
          "id": 1,
          "fullName": "Test User",
          "email": "user@example.com",
          "role": "Admin"
        }
      }
    }
    ```

### POST /auth/register

-   **Description:** Registers a new user and returns a JWT token.
-   **Auth:** None
-   **Request Body:**
    ```json
    {
      "fullName": "New User",
      "email": "new.user@example.com",
      "password": "password123",
      "role": "Sales"
    }
    ```
-   **Response:**
    ```json
    {
      "success": true,
      "data": {
        "token": "...",
        "user": {
          "id": 2,
          "fullName": "New User",
          "email": "new.user@example.com",
          "role": "Sales"
        }
      }
    }
    ```

### GET /auth/me

-   **Description:** Retrieves the currently authenticated user's information.
-   **Auth:** Required
-   **Response:**
    ```json
    {
      "success": true,
      "data": {
        "id": 1,
        "fullName": "Test User",
        "email": "user@example.com",
        "role": "Admin"
      }
    }
    ```

<br/>

---

## Customers

### GET /customers

-   **Description:** Retrieves a paginated list of customers.
-   **Auth:** `Admin`, `Sales`, `Accounts`
-   **Query Parameters:** `Pagination Query`
-   **Response:**
    ```json
    {
      "success": true,
      "data": [
        {
          "id": 1,
          "name": "Customer A",
          "email": "customer.a@example.com",
          "phone": "1234567890",
          "address": "123 Main St"
        }
      ],
      "meta": {
        "page": 1,
        "limit": 10,
        "total": 1
      }
    }
    ```

### GET /customers/:id

-   **Description:** Retrieves a single customer by their ID.
-   **Auth:** `Admin`, `Sales`, `Accounts`
-   **Response:**
    ```json
    {
      "success": true,
      "data": {
        "id": 1,
        "name": "Customer A",
        "email": "customer.a@example.com",
        "phone": "1234567890",
        "address": "123 Main St",
        "notes": []
      }
    }
    ```

### POST /customers

-   **Description:** Creates a new customer.
-   **Auth:** `Admin`, `Sales`
-   **Request Body:**
    ```json
    {
      "name": "New Customer",
      "email": "new.customer@example.com",
      "phone": "0987654321",
      "address": "456 Oak Ave"
    }
    ```
-   **Response:**
    ```json
    {
      "success": true,
      "data": {
        "id": 2,
        "name": "New Customer",
        "email": "new.customer@example.com",
        "phone": "0987654321",
        "address": "456 Oak Ave"
      }
    }
    ```

### PUT /customers/:id

-   **Description:** Updates an existing customer.
-   **Auth:** `Admin`, `Sales`
-   **Request Body:** (Same as POST /customers)
-   **Response:** (Same as POST /customers)

### DELETE /customers/:id

-   **Description:** Deletes a customer.
-   **Auth:** `Admin`
-   **Response:** `204 No Content`

### POST /customers/:id/notes

-   **Description:** Adds a note to a customer.
-   **Auth:** `Admin`, `Sales`
-   **Request Body:**
    ```json
    {
      "note": "This is a note."
    }
    ```
-   **Response:**
    ```json
    {
      "success": true,
      "data": {
        "id": 1,
        "customerId": 1,
        "note": "This is a note.",
        "createdAt": "...",
        "createdBy": "Test User"
      }
    }
    ```

<br/>

---

## Products

### GET /products

-   **Description:** Retrieves a paginated list of products.
-   **Auth:** `Admin`, `Warehouse`, `Sales`
-   **Query Parameters:** `Pagination Query`
-   **Response:**
    ```json
    {
      "success": true,
      "data": [
        {
          "id": 1,
          "name": "Product A",
          "description": "...",
          "price": 100,
          "quantity": 50
        }
      ],
      "meta": {
        "page": 1,
        "limit": 10,
        "total": 1
      }
    }
    ```

### GET /products/:id

-   **Description:** Retrieves a single product by its ID.
-   **Auth:** `Admin`, `Warehouse`, `Sales`
-   **Response:**
    ```json
    {
      "success": true,
      "data": {
        "id": 1,
        "name": "Product A",
        "description": "...",
        "price": 100,
        "quantity": 50
      }
    }
    ```

### POST /products

-   **Description:** Creates a new product.
-   **Auth:** `Admin`, `Warehouse`
-   **Request Body:**
    ```json
    {
      "name": "New Product",
      "description": "...",
      "price": 150,
      "quantity": 30
    }
    ```
-   **Response:**
    ```json
    {
      "success": true,
      "data": {
        "id": 2,
        "name": "New Product",
        "description": "...",
        "price": 150,
        "quantity": 30
      }
    }
    ```

### PUT /products/:id

-   **Description:** Updates an existing product.
-   **Auth:** `Admin`, `Warehouse`
-   **Request Body:** (Same as POST /products)
-   **Response:** (Same as POST /products)

### DELETE /products/:id

-   **Description:** Deletes a product.
-   **Auth:** `Admin`
-   **Response:** `204 No Content`

### GET /products/stock-movements

-   **Description:** Retrieves a list of stock movements.
-   **Auth:** `Admin`, `Warehouse`
-   **Query Parameters:**
    | Field       | Type   | Description                      |
    | ----------- | ------ | -------------------------------- |
    | `productId` | number | (Optional) Filter by product ID. |
-   **Response:**
    ```json
    {
      "success": true,
      "data": [
        {
          "id": 1,
          "productId": 1,
          "quantityChanged": 10,
          "movementType": "IN",
          "reason": "Initial stock",
          "createdAt": "..."
        }
      ]
    }
    ```

### POST /products/stock-movements

-   **Description:** Records a new stock movement.
-   **Auth:** `Admin`, `Warehouse`
-   **Request Body:**
    ```json
    {
      "productId": 1,
      "quantityChanged": 5,
      "movementType": "OUT",
      "reason": "Sale"
    }
    ```
-   **Response:**
    ```json
    {
      "success": true,
      "data": {
        "id": 2,
        "productId": 1,
        "quantityChanged": 5,
        "movementType": "OUT",
        "reason": "Sale",
        "createdAt": "..."
      }
    }
    ```

<br/>

---

## Challans

### GET /challans

-   **Description:** Retrieves a paginated list of challans.
-   **Auth:** `Admin`, `Sales`, `Accounts`
-   **Query Parameters:** `Pagination Query`
-   **Response:**
    ```json
    {
      "success": true,
      "data": [
        {
          "id": 1,
          "challanDate": "...",
          "status": "PENDING",
          "totalAmount": 1200
        }
      ],
      "meta": {
        "page": 1,
        "limit": 10,
        "total": 1
      }
    }
    ```

### GET /challans/:id

-   **Description:** Retrieves a single challan by its ID.
-   **Auth:** `Admin`, `Sales`, `Accounts`
-   **Response:**
    ```json
    {
      "success": true,
      "data": {
        "id": 1,
        "challanDate": "...",
        "status": "PENDING",
        "totalAmount": 1200,
        "items": []
      }
    }
    ```

### POST /challans

-   **Description:** Creates a new challan.
-   **Auth:** `Admin`, `Sales`
-   **Request Body:**
    ```json
    {
      "customerId": 1,
      "challanDate": "...",
      "items": [
        {
          "productId": 1,
          "quantity": 10,
          "unitPrice": 120
        }
      ]
    }
    ```
-   **Response:**
    ```json
    {
      "success": true,
      "data": {
        "id": 2,
        "status": "PENDING",
        "totalAmount": 1200
      }
    }
    ```

### PUT /challans/:id

-   **Description:** Updates an existing challan.
-   **Auth:** `Admin`, `Sales`
-   **Request Body:** (Same as POST /challans)
-   **Response:** (Same as POST /challans)

### PATCH /challans/:id/confirm

-   **Description:** Confirms a challan.
-   **Auth:** `Admin`, `Sales`
-   **Response:**
    ```json
    {
      "success": true,
      "data": {
        "id": 1,
        "status": "CONFIRMED"
      }
    }
    ```

### PATCH /challans/:id/cancel

-   **Description:** Cancels a challan.
-   **Auth:** `Admin`, `Sales`
-   **Response:**
    ```json
    {
      "success": true,
      "data": {
        "id": 1,
        "status": "CANCELLED"
      }
    }
    ```
