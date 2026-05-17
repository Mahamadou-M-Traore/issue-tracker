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

The application uses PostgreSQL and requires two tables: `users` and `issues`.

The PostgreSQL `pgcrypto` extension must be enabled because the application relies on `gen_random_uuid()` for generating public UUID identifiers.

The API uses `public_id` values for all external lookups and relationships instead of numeric primary keys.

## The `users` table must contain:

-   a sequential numeric primary key `id`
-   a unique UUID `public_id`
-   a unique `username`
-   `password_hash`
-   `role`
-   `full_name`
-   `created_at`

### Valid user roles:

-   `admin`
-   `user`

## The `issues` table must contain:

-   a sequential numeric primary key `id`
-   a unique UUID `public_id`
-   `title`
-   nullable `description`
-   `priority`
-   `status`
-   `date_created`
-   nullable `completed_at`
-   nullable `assigned_to`

###  Valid priorities:

-   `low`
-   `medium`
-   `high`

### Valid statuses:

-   `available`
-   `in_progress`
-   `finished`

`assigned_to` must reference `users.public_id`.

### UUIDs and timestamps are expected to be generated automatically by PostgreSQL using default values.

