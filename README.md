

# CampusFlow

A backend API for a campus event discovery and registration platform. CampusFlow allows students to discover events, register for them, save events for later, and manage their registrations. Organizers can create and manage events and view their participants.

## Repository

GitHub: https://github.com/g-divagar/CampusFlow

## Features

### Student
- Register and log in securely.
- Browse published campus events.
- Register for events and cancel registrations.
- Save events and remove saved events.
- View personal registrations and saved events.

### Organizer
- Register and log in with an organizer role.
- Create, update, publish, and delete events.
- View participants registered for their events.

### Backend
- JWT-based authentication.
- Role-based authorization.
- Password hashing using bcryptjs.
- Duplicate registration prevention.
- Event capacity validation.
- Organizer ownership checks.
- Automated API tests.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** SQLite
- **ORM:** Prisma 8
- **Authentication:** JSON Web Tokens (JWT)
- **Password Hashing:** bcryptjs
- **Testing:** Node.js Test Runner and Supertest

## Project Structure

```text
CampusFlow/
├── migrations/
│   ├── app/
│   └── snapshots/
├── src/
│   ├── middleware/
│   ├── prisma/
│   ├── routes/
│   ├── app.js
│   ├── prisma.js
│   └── server.js
├── tests/
│   └── api.test.js
├── .env.example
├── .gitattributes
├── .gitignore
├── package.json
├── package-lock.json
├── prisma.config.ts
├── prisma-8.md
├── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm

### 1. Clone the repository

```bash
git clone https://github.com/g-divagar/CampusFlow.git
cd CampusFlow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

```env
DATABASE_URL="file:./campusflow.db"
PORT=5000
JWT_SECRET="replace_with_a_secure_secret"
```

Use a secure, private JWT secret for your environment. Never commit the actual `.env` file to GitHub.

### 4. Set up the database

Apply the existing Prisma migration:

```bash
npx prisma db migrate
```

### 5. Start the development server

```bash
npm run dev
```

The API will be available at:

`http://localhost:5000`

## API Endpoints

All protected endpoints require a JWT access token in the request header.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a student or organizer |
| POST | `/api/auth/login` | Log in and receive a JWT |

### Events

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/events` | Browse published events |
| POST | `/api/events` | Create an event (organizer) |
| PATCH | `/api/events/:id` | Update an event (organizer) |
| PATCH | `/api/events/:id/publish` | Publish an event (organizer) |
| GET | `/api/events/:id/participants` | View event participants (organizer) |
| DELETE | `/api/events/:id` | Delete an event (organizer) |

### Registrations

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/registrations/:eventId` | Register for an event |
| GET | `/api/registrations/my` | View personal registrations |
| PATCH | `/api/registrations/:eventId/cancel` | Cancel a registration |

### Saved Events

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/saved/:eventId` | Save an event |
| GET | `/api/saved` | View saved events |
| DELETE | `/api/saved/:eventId` | Remove a saved event |

## Authentication

CampusFlow uses JSON Web Tokens (JWT) to authenticate users and protect API endpoints.

### How to obtain a token

1. Register using `POST /api/auth/register`.
2. Log in using `POST /api/auth/login`.
3. Copy the JWT token returned in the login response.
4. Include the token in the Authorization header when accessing protected endpoints.

### Authorization Header

```text
Authorization: Bearer <your_jwt_token>
```

Tokens expire after one day. Users need to log in again to obtain a new token.

The JWT secret is stored in the backend's environment variables and should remain private.

## Running Tests

Run the automated API test suite:

```bash
npm test
```

The test suite currently contains 14 automated tests covering:

- API availability.
- Registration validation.
- Login validation.
- Successful authentication.
- Role-based access restrictions.
- Event creation and publishing.
- Public event listing.
- Student event registration.
- Duplicate registration prevention.
- Saving events.
- Viewing saved events.

## Project Documentation

- `README.md` – Project overview and setup instructions.
- `DESIGN.md` – Architecture and database design.
- `AI_USE.md` – Disclosure of AI-assisted development.

