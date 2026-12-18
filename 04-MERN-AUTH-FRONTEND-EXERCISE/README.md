# MERN Frontend Authentication

Vite and React frontend for the authentication API in `03-MERN-USER-REQUEST-EXERCISE`.
The access token remains in the backend's HTTP-only cookie; the frontend only keeps
the current public user profile in memory.

## Run locally

1. Start the Exercise 3 backend on port `5000`.
2. Install and start this frontend:

   ```powershell
   npm install
   npm run dev
   ```

Vite forwards `/api` requests to `http://localhost:5000`. To use another backend
during local development, set `VITE_API_PROXY_TARGET` in a local `.env` file.
Do not include secrets in frontend environment variables.

## Features

- Restores the session with `GET /api/auth/me` on app startup.
- Protects the dashboard and redirects signed-in visitors away from login/register.
- Validates login and registration fields against the backend's requirements.
- Shows backend error messages and validation details, and disables pending submits.
- Handles later `401` responses by clearing in-memory user state and returning to login.
- Includes profile reload and logout controls.

## Vercel

`vercel.json` sends `/api/*` to the Render backend before applying the SPA fallback.
No Render URL was present in the repository when this frontend was created, so the
rewrite currently contains `YOUR-BACKEND`. Replace it with the deployed backend's
Render hostname before deploying, for example:

```json
{
  "source": "/api/:path*",
  "destination": "https://your-service.onrender.com/api/:path*"
}
```

The backend must be served over HTTPS in production so its secure, HTTP-only auth
cookie remains protected.

## Checks

```powershell
npm test
npm run lint
npm run build
npm audit
```
