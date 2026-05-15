# Build and Setup

### Acquire the files and navigate to project root:
```
git clone https://github.com/Majid-Shahani/issue-tracker.git
cd issue-tracker
```

### Create a `.env` file in the project root with the following variables:

```
PORT=3000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
```

Notes:
-   `DATABASE_URL`, `CLIENT_URL`, and `JWT_SECRET` are required or the server will fail validation during startup.
-   `PORT` defaults to `3000` if omitted.
-   PostgreSQL must be running locally or accessible through a hosted database provider.

### Install dependencies:

```
npm ci
```

Start the server:

```
node server/server.js
```

Server runs at:

```
http://localhost:3000
```

# Backend

an issue tracking system built with Node.js, Express, and PostgreSQL. The system includes JWT authentication, role-based access control, issue management, and interactive Swagger documentation.

## Features

-   User authentication
-   Role-based authorization
-   Issue creation and assignment
-   Issue status workflow
-   Swagger API documentation
- 
## Swagger Documentation

Interactive API documentation is available at:

```
http://localhost:3000/docs
```

Swagger UI allows testing endpoints directly from the browser.

## Authentication

Authentication is handled using JWT tokens stored in HTTP-only cookies.

Protected routes:

-   `/user/*`
-   `/issues/*`

Admin-only routes:

-   `PATCH /issues/:publicId/assign`
-   `DELETE /issues/:publicId`

## API Endpoints

### Auth

-   `POST /auth/register`
-   `POST /auth/login`
-   `POST /auth/logout`

### User

-   `GET /user/profile`

### Issues

-   `GET /issues`
-   `GET /issues/:publicId`
-   `POST /issues`
-   `PATCH /issues/:publicId/status`
-   `PATCH /issues/:publicId/assign`
-   `DELETE /issues/:publicId`

## Issue Workflow

Valid status transitions:

```
available → in_progress → finished
```

Rules:

-   Issues must be assigned before progressing.
-   Finished issues cannot be modified.
-   Only admins can assign or delete issues.
