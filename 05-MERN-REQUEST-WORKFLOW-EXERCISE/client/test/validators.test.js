import assert from "node:assert/strict";
import test from "node:test";
import {
  validateLogin,
  validateRegistration,
  validateRemarks,
  validateRequest,
} from "../src/utils/validators.js";

test("request validation accepts boundary values and trims purpose", () => {
  assert.deepEqual(
    validateRequest({
      loanType: "VEHICLE",
      amount: "10000",
      tenureMonths: "6",
      purpose: "  Vehicle purchase  ",
    }),
    {},
  );
});

test("request validation rejects invalid amount, fractional tenure and short purpose", () => {
  const errors = validateRequest({
    loanType: "CAR",
    amount: "10000001",
    tenureMonths: "12.5",
    purpose: " short ",
  });
  assert.deepEqual(Object.keys(errors).sort(), [
    "amount",
    "loanType",
    "purpose",
    "tenureMonths",
  ]);
});

test("partial request validation checks only the provided fields", () => {
  assert.deepEqual(validateRequest({ amount: "100000" }, true), {});
});

test("auth forms mirror the server's credentials rules", () => {
  assert.equal(
    validateLogin({ email: "bad", password: "" }).email,
    "Enter a valid email address.",
  );
  assert.equal(
    validateRegistration({
      name: "",
      email: "person@example.com",
      password: "weakpass",
      age: "17",
    }).password,
    "Password must contain an uppercase letter.",
  );
});

test("rejection remarks are required and capped at 300 characters", () => {
  assert.ok(validateRemarks("", true));
  assert.equal(validateRemarks("Reason", true), "");
  assert.ok(validateRemarks("x".repeat(301), false));
});
