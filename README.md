# High-Volume Search API — LogisticsHigh

A backend REST API for a last-mile delivery company. The API manages delivery records and provides fast searching, filtering, sorting, cursor-based pagination, authentication, and delivery status tracking.

The project is designed to handle more than 100,000 delivery records while maintaining reliable and auditable operations.

## 1. Project Overview

**Project:** High-Volume Search API  
**Stage:** Stage 2 — API & Data Layer  
**Domain:** Logistics and Last-Mile Delivery

### Main Features

- REST API built using Node.js and Express.
- MySQL database with structured migrations.
- 100,000+ generated delivery records.
- Full-text search.
- Filtering by city, status, priority, partner, and date.
- Sorting by supported fields.
- Stable cursor-based pagination.
- JWT authentication.
- Role-based authorization.
- Delivery status updates.
- Delivery history tracking.
- Audit logging for delivery status changes.
- Input validation and consistent error responses.
- Rate limiting and security middleware.
- Swagger API documentation.
- Automated API tests.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | REST API framework |
| MySQL 8 | Database |
| mysql2 | MySQL connection |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Zod | Request validation |
| Helmet | HTTP security headers |
| CORS | Cross-origin configuration |
| Express Rate Limit | Request rate limiting |
| Swagger | API documentation |
| Jest | Automated testing |
| Supertest | API testing |
| Faker.js | Test data generation |

## 3. Project Structure

```text
high-volume-search-api/
│
├── backend/
│   ├── database/
│   │   ├── migrations/
│   │   └── seeds/
│   │
│   ├── scripts/
│   │   └── migrate.js
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── tests/
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
│
└── README.md
```

## 4. Installation and Setup

### Prerequisites

Install the following:

- Node.js 20 or later
- MySQL 8 or later
- MySQL Workbench (optional)
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/rushabh-patil-1504/high-volume-search-api.git
```

### Step 2: Open the Backend Folder

```bash
cd high-volume-search-api/backend
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file inside the backend folder.

Use `.env.example` as your reference.

Configure your database connection and JWT settings.

Never upload your real `.env` file to GitHub.

### Step 5: Create the Database

Create the database in MySQL:

```sql
CREATE DATABASE logisticshigh_db;
```

### Step 6: Run Database Migrations

```bash
node scripts/migrate.js
```

This creates the required database tables and indexes.

### Step 7: Generate Sample Data

Run the project's seed script using the command configured in your backend package scripts.

The seed script generates sample users, customers, delivery partners, deliveries, delivery history, and audit records.

### Step 8: Start the Server

```bash
npm run dev
```

The API runs on:

```text
http://localhost:5000
```

## 5. API Documentation

Swagger documentation:

```text
http://localhost:5000/api-docs/
```

### Main Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/v1/health` | Health check | No |
| POST | `/api/v1/auth/login` | User login | No |
| GET | `/api/v1/auth/me` | Get logged-in user | Yes |
| GET | `/api/v1/deliveries` | Search deliveries | Yes |
| GET | `/api/v1/deliveries/:id` | Get delivery details | Yes |
| PATCH | `/api/v1/deliveries/:id/status` | Update delivery status | Yes |
| GET | `/api/v1/deliveries/:id/history` | Get delivery history | Yes |

### Authentication

The API uses JWT Bearer Token authentication.

First, log in using:

```http
POST /api/v1/auth/login
```

Use the returned token in protected requests:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Delivery Search

Example:

```http
GET /api/v1/deliveries?city=Surat&status=pending&limit=20
```

Supported search and filtering parameters include:

- `search`
- `city`
- `status`
- `priority`
- `partnerId`
- `startDate`
- `endDate`
- `limit`
- `cursor`
- `sortBy`
- `sortOrder`

Use the returned `nextCursor` to request the next page. Keep the same filters and sorting parameters when continuing pagination.

## 6. Database Design

The project uses MySQL.

Main tables:

| Table | Purpose |
|---|---|
| users | Stores user accounts and roles |
| customers | Stores customer information |
| delivery_partners | Stores delivery partner information |
| deliveries | Stores delivery records |
| delivery_status_history | Stores delivery status changes |
| audit_logs | Stores audit information |
| schema_migrations | Tracks completed migrations |

### Database Indexing

The deliveries table uses indexes for commonly filtered and sorted fields.

A FULLTEXT index supports searching across:

- Recipient name
- Delivery address
- Package description

Additional indexes support city, status, partner, customer, and creation-date queries.

## 7. Audit Logging

Every delivery status change is recorded.

The audit information includes:

- Delivery ID
- Previous status
- New status
- User who made the change
- Date and time of the change
- Request IP address

Delivery updates use database transactions to keep the delivery record, status history, and audit log consistent.

## 8. Performance Testing

The project uses MySQL `EXPLAIN ANALYZE` to inspect query performance.

Observed local test results:

| Query | Approximate Execution Time |
|---|---:|
| City and status filter | 2.74 ms |
| Full-text search | 9.27 ms |

Both tested queries completed below the 100 ms target in the local test environment.

Actual performance depends on hardware, database configuration, and data distribution.

## 9. Automated Testing

The project uses Jest and Supertest.

Run the tests:

```bash
npm test
```

The completed test suite contains 9 passing test cases.

The tests cover health checks, authentication, protected routes, and delivery API access.

## 10. Security Features

- JWT-based authentication.
- Role-based authorization.
- Password hashing.
- Request validation.
- SQL injection protection through parameterized queries.
- Helmet security headers.
- Rate limiting.
- Restricted JSON request size.
- Centralized error handling.
- Environment-based configuration.
- Sensitive environment files excluded from Git.

## 11. Demo Credentials

For local testing, the seeded employee account is:

```text
Email: employee1@logisticshigh.test
Password: Demo@12345
```

Use only local demo data. Do not use demo credentials in production.

## 12. Future Improvements

- Add advanced monitoring and logging.
- Add automated CI/CD deployment.
- Improve API documentation with additional response examples.
- Add production database backup procedures.
- Add further load and concurrency testing.

## 13. Author

**Rushabh Patil**

GitHub Repository:

https://github.com/rushabh-patil-1504/high-volume-search-api.git
