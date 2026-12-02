# 🎉 EventHive – Assignment 2 

> **Event & Ticket Booking Platform** > *A moduler backend for managing community event, ticket booking and role based authenthication.*

## 🔗 Projects Links 

| | |
| :--- | :--- |
| **GitHub Repo** | github url : https://github.com/code-with-rafi/Next-Level-2-Programming-Hero/tree/main/Tut-3%20Express%20Fundamental/Module-10%20Assignment-2 |
| **Live Development** | https://event-management-sigma-one.vercel.app/ |
| **Interview Video** |  https://drive.google.com/drive/folders/1JvptyKRX4f3r_tjQn00WCITSercI4Qf3?usp=drive_link |

---

## 📖 Overview
Using EventHive, organizers can published any event with fixed seats. Where any user can easily access the all event and also by creating account user can book any event. if necessary, user can also cancel the booking event at any time.

**Key features**
- JWT authentication with bcrypt hash password
- Role based access
- Event CRUD operation, ownership can check, update and delete
- Price calculating depends on ticket booking
- Restore seats after booking cancelation
- Centralized error handling


## 🛠️ Tech Stack

| Technology | Usase |
| :--- | :--- |
| **Node.js** | Runtime |
| **TypeScript** | Strict mode |
| **Express 5.x** | Web framework, feature based architecture |
| **PostgreSQL** | Database via pool, parameterized raw sql |
| **bcrypt** | Password hashing |
| **jsonwebtoken** | Token generation & verification |
| **Error Handling** | Centralized error-handling with AppError class |

---

## 📂 Project Structure

```text
├── README.md
├── package.json
├── tsconfig.json
├── .env.example
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   └── index.ts
    ├── db/
    │   └── index.ts              # Pool + initDB (table creation)
    ├── middleware/
    │   ├── auth.ts               # JWT verification + role check
    │   ├── error.middleware.ts   # Centralized error handler
    │   └── logger.ts
    ├── types/
    │   └── index.ts              # Role type, Express Request.user typing
    ├── utils/
    │   └── AppError.ts
    └── modules/
        ├── auth/                 # route, controller, service
        ├── event/                # route, controller, service, interface
        └── booking/              # route, controller, service, interface

```

---

## ⚙️ Environment Variable (.env)
```
PORT=5000
DATABASE_URL=postgresql://user:password@host:5432/dbname
JWT_SECRET=Secret_key
JWT_REFRESH_SECRET=Secret_key
```
> **Create secret key :** node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"


| Variable | Description |
| :--- | :--- |
| PORT | The server listen on |
| DATABASE_URL | PostgreSQL Connection Sring |
| JWT_SECRET | Used to sign and verify JWTs |
| JWT_REFRESH_SECRET | After sign user validity |

---

## 🗄️ Database Schema
### `users`
| Column | Type |	Constraints |
| :--- | :--- | :--- | 
| id |	SERIAL |	Primary key |
| name |	VARCHAR(255) |	NOT NULL |
| email |	VARCHAR(255) |	UNIQUE, NOT NULL |
| password |	VARCHAR(255) |	NOT NULL (bcrypt hash, never returned) |
| role |	VARCHAR(15) |	NOT NULL, DEFAULT attendee, CHECK in (attendee, organizer) |
| created_at / updated_at |	TIMESTAMPTZ |	DEFAULT NOW() |

### `events`
| Column |	Type |	Constraints |
| :--- | :--- | :--- | 
| id |	SERIAL | Primary key |
| title, description, category, location | TEXT |	NOT NULL |
| date |	TIMESTAMPTZ |	NOT NULL |
| total_seats |	INT |	NOT NULL, CHECK > 0 |
| available_seats |	INT |	NOT NULL, CHECK >= 0 and <= total_seats |
| price |	NUMERIC(10,2) |	NOT NULL, CHECK >= 0 |
| organizer_id |	INT |	NOT NULL, FK → users.id (ON DELETE CASCADE) |
| created_at / updated_at |	TIMESTAMPTZ	| DEFAULT NOW() |

### `bookings`
| Column |	Type |	Constraints |
| :--- | :--- | :--- | 
| id |	SERIAL |	Primary key |
| event_id |	INT |	NOT NULL, FK → events.id (ON DELETE CASCADE) |
| attendee_id |	INT |	NOT NULL, FK → users.id (ON DELETE CASCADE) |
| tickets_booked |	INT |	NOT NULL, CHECK > 0 |
| total_price |	NUMERIC(10,2) |	NOT NULL (tickets_booked × event.price) |
| status |	VARCHAR(15) |	NOT NULL, DEFAULT confirmed, CHECK in (confirmed, cancelled) |
| created_at / updated_at |	TIMESTAMPTZ |	DEFAULT NOW() |


---


## 🔐 Authentication & Authorization

- Passwords are hashed with bcrypt before storage.
- The JWT payload is `{ "id": <user id>, "role": "<role>" }`.
- Protected endpoints accept either header format:
  - `Authorization: Bearer <JWT_TOKEN>`
  - `Authorization: <JWT_TOKEN>`
- Missing, malformed, expired, or invalid token → `401`.
- Valid token but insufficient role → `403`.
- For routes with an `:id`, the resource is checked first (`404`), then ownership or permission (`403`).

| Role | Permissions |
| :--- | :--- |
| `attendee` | Register and log in, browse and search events, book tickets, view own bookings, cancel own bookings |
| `organizer` | Everything an attendee can do, except booking their own events (`403`), plus create, update, and delete their own events |

---

## 🌐 API Endpoints 

*Base URL: /api/v1*

| # |	Method |	Endpoint |	Access |
| :--- | :--- | :--- | :--- |
| 1 |	POST |	/auth/signup |	Public |
| 2 |	POST |	/auth/login |	Public |
| 3 |	POST |	/events |	Organizer |
| 4 |	GET |	/events |	Public |
| 5 |	GET |	/events/:id	 | Public |
| 6 |	PATCH	 |/events/:id |	Organizer (owner) |
| 7 |	DELETE |	/events/:id |	Organizer (owner) |
| 8 |	POST |	/bookings |	Authenticated |
| 9 |	GET | /bookings |	Authenticated
| 10 | PATCH |	/bookings/:id/cancel |	Authenticated (booking owner) |

### Standard response formats

**Success**
```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

**Error**
```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```
The `errors` array is optional for business-rule failures. Stack traces and raw SQL errors are never exposed.

---

### 🔹 Authentication

#### 1. User Registration
`POST /api/v1/auth/signup` · Public

`role` is optional and defaults to `attendee`. Only `attendee` and `organizer` are accepted.

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

**201 Created**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```
**Errors:** `400` validation failure · `409` email already registered

#### 2. User Login
`POST /api/v1/auth/login` · Public

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**200 OK**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```
**Errors:** `400` validation failure · `401` invalid email or password (same message for both)

---

### 🔹 Events

#### 3. Create Event
`POST /api/v1/events` · Organizer only · Requires `Authorization` header

`organizer_id` is taken from the token, never from the body. `available_seats` starts equal to `total_seats`.

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

**201 Created**
```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```
**Errors:** `400` validation failure · `401` missing/invalid token · `403` caller is not an organizer

#### 4. Get All Events
`GET /api/v1/events` or `GET /api/v1/events?search=TypeScript` · Public

- `search` (optional): case-insensitive partial match on `title` or `description`.
- Results are ordered by `created_at` descending (newest first).

**200 OK**
```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```
An empty result returns `200` with `"data": []`.

#### 5. Get Single Event
`GET /api/v1/events/:id` · Public

**200 OK**
```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```
**Errors:** `400` invalid id · `404` event not found

#### 6. Update Event
`PATCH /api/v1/events/:id` · Organizer who owns the event · Requires `Authorization` header

Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one required). Only the fields sent are changed.

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

**Seat adjustment:** when `total_seats` changes, `available_seats = new_total_seats − confirmed tickets sold`. If that would be negative, the request is rejected with `400`. Example: 50 seats with 10 sold, updated to 60 → `available_seats = 50`. Changing `price` affects only future bookings.

**200 OK**
```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```
**Errors:** `400` validation failure / empty body / `total_seats` below tickets sold · `401` · `403` not the owner · `404` event not found

#### 7. Delete Event
`DELETE /api/v1/events/:id` · Organizer who owns the event · Requires `Authorization` header

Deletion is refused if the event has any `confirmed` bookings.

**200 OK**
```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```
**Errors:** `400` event has confirmed bookings · `401` · `403` not the owner · `404` event not found

---

### 🔹 Bookings

#### 8. Book Event Tickets
`POST /api/v1/bookings` · Attendee or organizer · Requires `Authorization` header

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Business rules (checked in this order)**
1. Event not found → `404`
2. Caller is the event's organizer → `403`
3. Event date has already passed → `400`
4. `available_seats < tickets_booked` → `400` (sold out / insufficient seats)
5. `total_price = event.price × tickets_booked`
6. Seats are decremented and the booking is inserted with status `confirmed`, in one transaction

**201 Created**
```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```
**Errors:** `400` validation failure / insufficient seats / event already passed · `401` · `403` organizer booking own event · `404` event not found

#### 9. Get User Bookings
`GET /api/v1/bookings` · Authenticated · Requires `Authorization` header

Returns only the bookings of the logged-in user, newest first.

**200 OK**
```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```
An empty list returns `200` with `"data": []`. **Errors:** `401`

#### 10. Cancel Booking
`PATCH /api/v1/bookings/:id/cancel` · Authenticated, booking owner only · Requires `Authorization` header

**Business rules**
1. Booking not found → `404`; booking belongs to another user → `403`
2. Already cancelled → `409`
3. Event date has already passed → `400`
4. Status becomes `cancelled` and `tickets_booked` is added back to the event's `available_seats`, in one transaction

**200 OK**
```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```
**Errors:** `400` invalid id / event already passed · `401` · `403` booking belongs to another user · `404` booking not found · `409` already cancelled

---

## 🚦 HTTP Status Codes

| Code | Meaning |
| :-: | :--- |
| `200` | Successful GET, PATCH, DELETE |
| `201` | Resource created (signup, create event, book tickets) |
| `400` | Validation failure, invalid input, insufficient seats, event already passed, `total_seats` below tickets sold, deletion blocked by confirmed bookings |
| `401` | Missing, malformed, expired, or invalid token |
| `403` | Wrong role, organizer booking their own event, or accessing another user's resource |
| `404` | Event, booking, or user not found |
| `409` | Duplicate email, or cancelling an already cancelled booking |
| `500` | Unexpected server or database failure |

---


## 👤 Author

**Your Name**
GitHub: [@code-with-rafi](https://github.com/code-with-rafi)
