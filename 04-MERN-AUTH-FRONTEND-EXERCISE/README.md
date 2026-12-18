# MERN Frontend Authentication

Vite and React frontend for the authentication API in `03-MERN-USER-REQUEST-EXERCISE`.
The access token remains in the backend's HTTP-only cookie; the frontend only keeps
the current public user profile in memory.

## Run locally

1. Install and start this frontend:

   ```powershell
   npm install
   npm run dev
   ```

Vite forwards `/api` requests to the configured backend. It uses
`VITE_API_PROXY_TARGET` first, then `VITE_API_URL`, and falls back to
`http://localhost:5000`. The local `.env` file points to the deployed Exercise 3
backend. `.env` files are ignored by Git; do not put credentials or other secrets
in frontend environment variables.

## Features

- Restores the session with `GET /api/auth/me` on app startup.
- Protects the dashboard and redirects signed-in visitors away from login/register.
- Validates login and registration fields against the backend's requirements.
- Shows backend error messages and validation details, and disables pending submits.
- Handles later `401` responses by clearing in-memory user state and returning to login.
- Includes profile reload and logout controls.

## Vercel

`vercel.json` sends `/api/*` to the Exercise 3 Render backend before applying the
SPA fallback.

The backend must be served over HTTPS in production so its secure, HTTP-only auth
cookie remains protected.

## Checks

```powershell
npm test
npm run lint
npm run build
npm audit
```
frontend url on vercel : https://mern-fsd-exercises-44611335.vercel.app