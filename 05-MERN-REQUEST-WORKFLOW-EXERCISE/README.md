# Loan Request Workflow

Standalone Exercise 5 implementation. The `server` contains the Express API and
the `client` contains the React/Vite application. They use the Exercise 5
database (`mern_fsd_request_workflow`) and do not depend on Exercises 1–4.

## Local setup

1. Copy `server/.env.example` to `server/.env` and set `MONGO_URI` to your own
   Atlas cluster, plus a unique `JWT_SECRET`.
2. From `server`, run `npm install`, `npm run create-admin`, and `npm start`.
   The API listens on port 5000 by default.
3. From `client`, run `npm install` and `npm run dev`. Vite proxies `/api` to
   `http://localhost:5000`.

The client uses Axios `1.22.0` and React Router 7.18.4 or newer. Run `npm test`,
`npm run lint`, `npm run build`, and `npm audit` from `client`; run `npm test`
and `npm audit` from `server`.

The admin script requires `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and
`ADMIN_AGE` in `server/.env`. Use a strong one-time password, then remove
`ADMIN_PASSWORD` after creating the administrator. Never commit `.env` files.

## Request workflow

Users create drafts, edit draft details, submit drafts, discard drafts, and
cancel pending requests. Administrators can list submitted requests and approve
or reject pending requests. Draft discard is a soft delete; role checks, owner
checks, and status transitions are enforced by the API.

## Deployment

- Deploy `server` as a Render web service with root directory
  `05-MERN-REQUEST-WORKFLOW-EXERCISE/server`, build command `npm install`, and
  start command `npm start`. Configure `MONGO_URI`, `JWT_SECRET`,
  `JWT_EXPIRES_IN=1d`, and `NODE_ENV=production`.
- Deploy `client` on Vercel with root directory
  `05-MERN-REQUEST-WORKFLOW-EXERCISE/client`. Replace the placeholder host in
  `client/vercel.json` with the Render URL for this Exercise 5 server before
  deployment. The API rewrite must remain above the SPA fallback.
- Use the same Atlas database for local and Render server environments.

## Checks

```powershell
# server
npm test
npm audit

# client
npm test
npm run lint
npm run build
npm audit
```
