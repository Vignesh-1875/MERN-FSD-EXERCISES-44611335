# JWT Authentication with Secure Cookies

Standalone Express, Mongoose, and MongoDB exercise for JWT-based authentication and role-based access control.

## Setup

1. Copy `.env.example` to `.env`.
2. Set `MONGO_URI` and replace `JWT_SECRET` with a random value, for example:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```
3. Set `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_AGE` temporarily to create the first admin.
4. Install packages and run the API:

   ```powershell
   npm install
   npm start
   ```
5. Create the first admin with `npm run create-admin`, then remove `ADMIN_PASSWORD` from `.env`.

Never commit `.env` or share `JWT_SECRET`. The server refuses to start without `JWT_SECRET`.

## Endpoints

| Method | Route | Access |
|---|---|---|
| GET | `/health` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Authenticated |
| GET | `/api/auth/me` | Authenticated |
| GET | `/api/users` | ADMIN |
| GET | `/api/users/:id` | Own profile or ADMIN |
| PATCH | `/api/users/:id` | Own profile or ADMIN |
| DELETE | `/api/users/:id` | ADMIN |

The login JWT is sent only in an httpOnly `token` cookie. User passwords are hashed with bcrypt and omitted from API responses.
