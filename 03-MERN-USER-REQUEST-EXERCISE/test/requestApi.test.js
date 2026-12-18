const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { app } = require("../index");
const { authorizeRoles } = require("../middleware/authMiddleware");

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

test("health endpoint remains public", async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    status: "OK",
    message: "Server is running"
  });
});

test("request endpoints require authentication and request deletion is unavailable", async () => {
  const createResponse = await fetch(`${baseUrl}/api/requests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      loanType: "HOME",
      amount: 100000,
      tenureMonths: 60,
      purpose: "Purchase a home"
    })
  });
  assert.equal(createResponse.status, 401);

  const deleteResponse = await fetch(
    `${baseUrl}/api/requests/665f1c2e8a1b2c3d4e5f6a7b`,
    { method: "DELETE" }
  );
  assert.equal(deleteResponse.status, 404);
  assert.equal((await deleteResponse.json()).message, "Route not found");
});

test("role middleware reports the required role", () => {
  let actualError;
  authorizeRoles("USER")(
    { user: { role: "ADMIN" } },
    null,
    (error) => { actualError = error; }
  );

  assert.equal(actualError.status, 403);
  assert.equal(actualError.message, "Access denied: USER role required");
});
