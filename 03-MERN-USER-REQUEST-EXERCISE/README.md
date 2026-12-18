# User and Request Models: Bank Loan Requests

Standalone bank loan request API. It uses the authentication and secure-cookie flow from Exercise 2, adds a one-to-many `User` -> `Request` relationship, and enforces request ownership and status transitions.

## Setup

1. Copy `.env.example` to `.env`. Use a new `JWT_SECRET`, generated with:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```
2. Set `MONGO_URI` to the `mern_fsd_bank_requests` database and configure the admin values.
3. Install dependencies, create the initial admin, then remove `ADMIN_PASSWORD` from `.env`:

   ```powershell
   npm install
   npm run create-admin
   npm start
   ```

Never commit `.env` or `node_modules`.

## API

| Method | Route | Access |
|---|---|---|
| GET | `/health` | Public |
| POST / GET | `/api/auth/register`, `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Authenticated |
| GET | `/api/auth/me` | Authenticated |
| POST | `/api/requests` | USER |
| GET | `/api/requests/my` | USER |
| GET | `/api/requests` | ADMIN |
| GET | `/api/requests/:id` | Owner or ADMIN |
| PATCH | `/api/requests/:id` | Owner, while PENDING |
| PATCH | `/api/requests/:id/cancel` | Owner, while PENDING |
| PATCH | `/api/requests/:id/status` | ADMIN, while PENDING |
| GET | `/api/users`, `/api/users/:id`, `/api/users/:id/requests` | ADMIN |
| DELETE | `/api/users/:id` | ADMIN; deletes that user's requests too |

Backend URL on render : https://mern-fsd-exercises-44611335.onrender.com

Requests reference users by ObjectId and populate only safe user fields. Request owners and reviewers come from the authenticated user, never from client-supplied fields.
