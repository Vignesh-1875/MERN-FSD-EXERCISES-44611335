const assert = require("node:assert/strict");
const { test } = require("node:test");
const Request = require("../model/requestSchema");

test("request schema validates loan type, amount, whole-number tenure, and purpose", async () => {
  const request = new Request({
    user: "665f1c2e8a1b2c3d4e5f6a7b",
    loanType: "CAR",
    amount: 5000,
    tenureMonths: 12.5,
    purpose: "short"
  });

  await assert.rejects(request.validate(), (error) => {
    assert.equal(error.name, "ValidationError");
    assert.ok(error.errors.loanType);
    assert.match(error.errors.amount.message, /10,000/);
    assert.ok(error.errors.tenureMonths);
    assert.ok(error.errors.purpose);
    return true;
  });
});
