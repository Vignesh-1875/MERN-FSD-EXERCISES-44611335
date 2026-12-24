import assert from "node:assert/strict";
import test from "node:test";
import {
  validateLogin,
  validateRegistration,
} from "../src/utils/validation.js";
import { getApiErrorMessage } from "../src/utils/apiErrors.js";

test("API errors identify an unreachable server", () => {
  assert.equal(getApiErrorMessage(new Error("Network Error")), "Cannot reach the server");
  assert.equal(
    getApiErrorMessage({ response: { status: 502 } }),
    "Cannot reach the server",
  );
});

test("login validation rejects missing and malformed credentials", () => {
  assert.deepEqual(validateLogin({ email: "", password: "" }), {
    email: "Email is required.",
    password: "Password is required.",
  });
  assert.equal(
    validateLogin({ email: "not-an-email", password: "secret" }).email,
    "Enter a valid email address.",
  );
});

test("registration validation enforces backend password and age rules", () => {
  const errors = validateRegistration({
    name: " ",
    email: "person@example.com",
    password: "weakpass",
    age: "17",
  });

  assert.equal(errors.name, "Name is required.");
  assert.equal(errors.password, "Password must contain an uppercase letter.");
  assert.equal(errors.age, "Age must be a whole number of 18 or older.");
});

test("registration accepts valid backend-compatible details", () => {
  assert.deepEqual(
    validateRegistration({
      name: "Taylor User",
      email: "taylor@example.com",
      password: "GoodPass!1",
      age: "28",
    }),
    {},
  );
});
