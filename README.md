# User REST API

A basic REST API built with **Node.js** and **Express** that exposes CRUD operations for a `User` entity (`name`, `email`, `age`). Data is stored in memory, so the project focuses purely on REST design, Express routing, JSON handling and API testing.

## Features

- Full CRUD for users: create, list, get, replace, partially update and delete
- Input validation with clear, field-level error details
- Consistent JSON error responses (`400`, `404`, `405`, `409`, `500`)
- Pagination and filtering on the users collection
- Duplicate email protection (`409 Conflict`)
- Centralized error handling, request logging and 404 handling
- CORS enabled for cross-origin clients
- Health check endpoint
- Automated tests using the built-in `node:test` runner
- Postman collection covering the full CRUD flow

## Tech Stack

- [Node.js](https://nodejs.org/) (>= 18, developed on Node 22)
- [Express 5](https://expressjs.com/)
- [cors](https://www.npmjs.com/package/cors)
- Node's built-in `node:test`, `node:assert` and `fetch` for tests

## Getting Started

### Prerequisites

- Node.js 18 or newer (Node 20.12+ recommended for built-in `.env` loading)

### Installation

```bash
npm install
```

### Running the server

```bash
npm start        # start the API on http://localhost:3000
npm run dev      # start with --watch for auto-restart on file changes
npm test         # run the automated test suite
```

The server starts on port `3000` by default. Override it with the `PORT` environment variable or a `.env` file (see [Configuration](#configuration)).

## Project Structure

```text
rest-api/
├── postman/
│   └── User REST API.postman_collection.json
├── src/
│   ├── app.js                    # Express app: middleware and routes
│   ├── server.js                 # Entry point: starts the HTTP server
│   ├── config.js                 # Loads env vars and exposes config
│   ├── controllers/
│   │   └── userController.js     # Request handlers for /api/users
│   ├── data/
│   │   └── users.js              # In-memory user store with seed data
│   ├── middleware/
│   │   ├── errorHandler.js       # Central error handler
│   │   ├── logger.js             # Request logger
│   │   ├── methodNotAllowed.js   # 405 handler with Allow header
│   │   └── notFound.js           # 404 handler for unknown routes
│   ├── routes/
│   │   └── userRoutes.js         # Router for /api/users
│   └── utils/
│       ├── ApiError.js           # Error class carrying HTTP status
│       ├── parseUserId.js        # Validates :id route params
│       └── validateUser.js       # Payload validation helpers
├── tests/
│   ├── errors.test.js            # Integration tests for error scenarios
│   ├── users.test.js             # Integration tests for CRUD endpoints
│   └── validation.test.js        # Unit tests for validation utilities
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Configuration

Copy `.env.example` to `.env` and adjust as needed:

| Variable      | Default       | Description                                          |
| ------------- | ------------- | ---------------------------------------------------- |
| `PORT`        | `3000`        | Port the HTTP server listens on                      |
| `NODE_ENV`    | `development` | Environment name (`test` silences request logs)      |
| `CORS_ORIGIN` | `*`           | Value for the `Access-Control-Allow-Origin` header   |

## API Reference

Base URL: `http://localhost:3000`

All request and response bodies are JSON. Send `Content-Type: application/json` on `POST`, `PUT` and `PATCH` requests.

### User model

```json
{
  "id": 1,
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "age": 28
}
```

Validation rules:

- `name` – required, non-empty string
- `email` – required, valid email address, unique (case-insensitive)
- `age` – required, integer between `1` and `120`

### Endpoints

| Method   | Endpoint           | Description                          | Success |
| -------- | ------------------ | ------------------------------------ | ------- |
| `GET`    | `/`                | Welcome text                         | `200`   |
| `GET`    | `/api/health`      | Health check                         | `200`   |
| `GET`    | `/api/users`       | List users (filter + paginate)       | `200`   |
| `POST`   | `/api/users`       | Create a user                        | `201`   |
| `GET`    | `/api/users/:id`   | Get a single user                    | `200`   |
| `PUT`    | `/api/users/:id`   | Replace a user (all fields required) | `200`   |
| `PATCH`  | `/api/users/:id`   | Partially update a user              | `200`   |
| `DELETE` | `/api/users/:id`   | Delete a user                        | `204`   |

---

#### `GET /api/health`

```json
{
  "status": "ok",
  "uptime": 12.34,
  "timestamp": "2026-12-20T20:00:00.000Z"
}
```

#### `GET /api/users`

Returns a paginated list of users.

Query parameters:

| Parameter | Type    | Default | Description                                   |
| --------- | ------- | ------- | --------------------------------------------- |
| `name`    | string  | –       | Case-insensitive substring match on `name`    |
| `minAge`  | integer | –       | Minimum age (inclusive), `0`–`120`            |
| `maxAge`  | integer | –       | Maximum age (inclusive), `0`–`120`            |
| `page`    | integer | `1`     | Page number, `>= 1`                           |
| `limit`   | integer | `10`    | Page size, `1`–`100`                          |

```bash
curl "http://localhost:3000/api/users?name=alice&minAge=20&maxAge=35&page=1&limit=10"
```

```json
{
  "data": [
    {
      "id": 1,
      "name": "Alice Johnson",
      "email": "alice@example.com",
      "age": 28
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

#### `POST /api/users`

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Diana Prince","email":"diana@example.com","age":30}'
```

Response: `201 Created` with a `Location: /api/users/4` header.

```json
{
  "id": 4,
  "name": "Diana Prince",
  "email": "diana@example.com",
  "age": 30
}
```

#### `GET /api/users/:id`

```bash
curl http://localhost:3000/api/users/1
```

Returns the user, or `404 Not Found` if it does not exist.

#### `PUT /api/users/:id`

Replaces all mutable fields. The full user payload is required.

```bash
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice Cooper","email":"alice.cooper@example.com","age":29}'
```

#### `PATCH /api/users/:id`

Updates only the provided fields. At least one of `name`, `email` or `age` is required.

```bash
curl -X PATCH http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"age":30}'
```

#### `DELETE /api/users/:id`

```bash
curl -i -X DELETE http://localhost:3000/api/users/1
```

Returns `204 No Content` on success, or `404 Not Found`.

### Error Responses

Errors are returned as JSON in a consistent shape:

```json
{
  "error": "Bad Request",
  "message": "Invalid user data",
  "details": [
    "email is required and must be a valid email address"
  ]
}
```

| Status | When                                                                 |
| ------ | -------------------------------------------------------------------- |
| `400`  | Invalid payload, invalid `:id`, bad query values or malformed JSON   |
| `404`  | User not found or unknown route                                      |
| `405`  | Unsupported method on a valid path (includes an `Allow` header)      |
| `409`  | Email already belongs to another user                                |
| `500`  | Unexpected server error                                              |

## Testing

### Automated tests

```bash
npm test
```

The suite covers validation utilities, every CRUD endpoint, filtering/pagination and error scenarios (about 33 tests).

### Postman

1. Start the server with `npm start`.
2. Import `postman/User REST API.postman_collection.json` into Postman.
3. Confirm the `baseUrl` collection variable (`http://localhost:3000` by default).
4. Send requests individually, or use the **Collection Runner** to execute the full flow:
   health check → list → create → get → filter → update → patch → delete → confirm 404.

The collection includes test scripts asserting status codes and response bodies, and it saves the newly created user's id to the `userId` variable for subsequent requests.

## Notes

- Data lives in memory and resets to the seed users every time the server restarts.
- Because of the in-memory store, this project is intended for learning REST API basics rather than production use.

## License

MIT
