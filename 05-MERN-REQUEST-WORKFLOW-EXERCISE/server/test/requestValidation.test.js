const assert = require("node:assert/strict");
const test = require("node:test");
const {
  normalizeDraft,
  validateRemarks,
} = require("../utils/requestValidation");

test("valid draft values are normalized", () => {
  assert.deepEqual(
    normalizeDraft({
      loanType: "HOME",
      amount: "250000",
      tenureMonths: "120",
      purpose: "  Buy a family home  ",
    }),
    {
      fields: {
        loanType: "HOME",
        amount: 250000,
        tenureMonths: 120,
        purpose: "Buy a family home",
      },
      errors: [],
    },
  );
});

test("draft validation rejects invalid types, ranges and fractional tenure", () => {
  const result = normalizeDraft({
    loanType: "CAR",
    amount: 9999,
    tenureMonths: 12.5,
    purpose: "short",
  });
  assert.equal(result.errors.length, 4);
});

test("partial draft updates validate only submitted editable fields", () => {
  assert.deepEqual(normalizeDraft({ amount: 20000 }, true), {
    fields: { amount: 20000 },
    errors: [],
  });
});

test("remarks are required for rejection and capped at 300 characters", () => {
  assert.equal(
    validateRemarks("", true).message,
    "Remarks are required when rejecting a request",
  );
  assert.deepEqual(validateRemarks("Approved", false), {
    remarks: "Approved",
  });
  assert.equal(validateRemarks("x".repeat(301), false).errors.length, 1);
});
