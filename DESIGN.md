

# CampusFlow – Design Document

## 1. Overview

CampusFlow is a backend API designed to simplify campus event discovery and registration. It provides separate functionality for students and organizers through role-based access control.

The backend is built using Node.js, Express.js, Prisma 8, and SQLite.

## 2. System Architecture

The application follows a layered route-based structure.

```text
Client / API Request
        |
        v
   Express Server
        |
        v
 Authentication Middleware
        |
        v
     API Routes
        |
        v
    Prisma ORM
        |
        v
    SQLite Database
```

### Main Components

- **server.js:** Starts the Express server.
- **app.js:** Configures Express middleware and API routes.
- **routes/:** Contains authentication, event, registration, and saved-event endpoints.
- **middleware/:** Handles JWT authentication and role authorization.
- **prisma/:** Contains the database contract and Prisma runtime setup.
- **tests/:** Contains automated API tests.

## 3. Database Design

CampusFlow uses four main database models.

### User

Stores student and organizer account information.

| Field | Description |
|---|---|
| id | Unique user identifier |
| name | User's name |
| email | Unique email address |
| password | Hashed password |
| role | STUDENT or ORGANIZER |
| createdAt | Account creation time |
| updatedAt | Last update time |

### Event

Stores campus event information.

| Field | Description |
|---|---|
| id | Unique event identifier |
| title | Event title |
| description | Event description |
| category | Event category |
| venue | Event location |
| date | Event date |
| capacity | Maximum participants |
| status | DRAFT or PUBLISHED |
| organizerId | ID of the organizer who created it |
| createdAt | Creation time |
| updatedAt | Last update time |

### Registration

Stores student registrations for events.

| Field | Description |
|---|---|
| id | Unique registration identifier |
| studentId | Registered student's ID |
| eventId | Associated event ID |
| status | REGISTERED or CANCELLED |
| registeredAt | Registration time |

A unique constraint on `studentId` and `eventId` prevents duplicate registration records.

### SavedEvent

Stores events saved by students.

| Field | Description |
|---|---|
| id | Unique saved-event identifier |
| studentId | Student's ID |
| eventId | Saved event's ID |
| createdAt | Time the event was saved |

A unique constraint on `studentId` and `eventId` prevents duplicate saved-event records.

## 4. Entity Relationships

- One organizer can create multiple events.
- One student can register for multiple events.
- One event can have multiple student registrations.
- One student can save multiple events.
- One event can be saved by multiple students.

The Registration and SavedEvent models connect students and events through separate relationships.

## 5. Authentication and Authorization

CampusFlow uses JSON Web Tokens for authentication.

1. A user registers with their name, email, password, and role.
2. The password is hashed using bcryptjs before storage.
3. During login, the supplied password is compared with the stored hash.
4. A JWT is generated after successful authentication.
5. Protected endpoints verify the JWT before processing requests.
6. Role-based middleware restricts organizer and student operations.

### Role Permissions

| Operation | Student | Organizer |
|---|---|---|
| Browse published events | Yes | Yes |
| Register for events | Yes | No |
| Save events | Yes | No |
| Create events | No | Yes |
| Manage own events | No | Yes |
| View own event participants | No | Yes |

## 6. Important Business Rules

- Only published events appear in the public event listing.
- Only students can register for events.
- Only organizers can create and manage events.
- Organizers can manage only events they own.
- A student cannot have duplicate registration records for the same event.
- Cancelled registrations can be activated again.
- Event capacity must be a positive integer.
- An event's capacity cannot be reduced below its active registration count.
- Events with existing registration or saved-event records cannot be deleted.

## 7. Error Handling

The API uses HTTP status codes to communicate the result of requests.

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request data |
| 401 | Authentication required |
| 403 | Access forbidden or invalid token |
| 404 | Resource not found |
| 409 | Conflict, such as duplicate registration |

## 8. Testing Strategy

The project uses Node.js's built-in test runner and Supertest.

Automated tests cover:

- API availability.
- Registration validation.
- Login validation.
- Successful authentication.
- Role-based access restrictions.
- Event creation and publishing.
- Public event listing.
- Student event registration.
- Duplicate registration prevention.
- Saving and viewing saved events.

