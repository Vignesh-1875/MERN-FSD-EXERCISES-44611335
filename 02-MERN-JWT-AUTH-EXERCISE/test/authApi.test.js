const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { app } = require("../index");

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("health endpoint is public and returns the documented response", async () => {
  const response = await fetch(`${baseUrl}/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    status: "OK",
    message: "Server is running"
  });
});

test("protected endpoints reject missing cookies and POST /api/users is not registered", async () => {
  const authResponse = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(authResponse.status, 401);
  assert.deepEqual(await authResponse.json(), {
    success: false,
    message: "Not authorized, please login"
  });

  const usersResponse = await fetch(`${baseUrl}/api/users`, { method: "POST" });
  assert.equal(usersResponse.status, 404);
  assert.deepEqual(await usersResponse.json(), {
    success: false,
    message: "Route not found"
  });
});
