# MERN User Management Exercise

CRUD REST API built with Node.js, Express, Mongoose, MongoDB, and bcryptjs.

## Setup

1. Copy `.env.example` to `.env`.
2. Set `MONGO_URI` to your local MongoDB or MongoDB Atlas connection string.
3. Install dependencies and start the server:

```powershell
npm install
npm start
```

## Endpoints

| Method | Route | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/api/users` | Create a user |
| GET | `/api/users` | Get all users |
| GET | `/api/users/:id` | Get one user |
| PATCH | `/api/users/:id` | Update a user |
| DELETE | `/api/users/:id` | Delete a user |
