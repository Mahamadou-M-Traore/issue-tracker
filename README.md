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
You need to manually edit your database to have an account with admin role.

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


# Database Structure

The application requires a PostgreSQL database with two tables: `users` and `issues`.

The database must have the `pgcrypto` extension enabled because UUID values are generated using `gen_random_uuid()`.

## The `users` table must contain:

-   a unique `public_id` UUID
-   a unique `username`
-   `password_hash`
-   `role`
-   `full_name`
-   `created_at`

### Valid user roles are:

-   `admin`
-   `user`

## The `issues` table must contain:

-   a unique `public_id` UUID
-   `title`
-   `description`
-   `priority`
-   `status`
-   `date_created`
-   `completed_at`
-   `assigned_to`

### Valid issue priorities are:

-   `low`
-   `medium`
-   `high`

### Valid issue statuses are:

-   `available`
-   `in_progress`
-   `finished`

### `assigned_to` must reference `users.public_id`.
