const assert = require("node:assert/strict");
const { test } = require("node:test");
const Request = require("../model/requestSchema");
const {
  createRequest,
  updateRequest
} = require("../service/requestServices");

test("request creation takes ownership from the authenticated user and ignores server fields", async (context) => {
  const ownerId = "665f1c2e8a1b2c3d4e5f6a7b";
  const adminId = "665f1c2e8a1b2c3d4e5f6a01";
  const create = context.mock.method(Request, "create", async (fields) => fields);

  const result = await createRequest(ownerId, {
    user: adminId,
    loanType: "HOME",
    amount: 100000,
    tenureMonths: 60,
    purpose: "Purchase a home",
    status: "APPROVED",
    reviewedBy: adminId
  });

  assert.equal(create.mock.callCount(), 1);
  assert.deepEqual(result, {
    user: ownerId,
    loanType: "HOME",
    amount: 100000,
    tenureMonths: 60,
    purpose: "Purchase a home"
  });
});

test("admins cannot edit requests, even if they own them", async (context) => {
  const ownerId = "665f1c2e8a1b2c3d4e5f6a7b";
  context.mock.method(Request, "findById", async () => ({
    user: ownerId,
    status: "PENDING"
  }));

  await assert.rejects(
    updateRequest(
      "665f1c2e8a1b2c3d4e5f6a01",
      { _id: ownerId, role: "ADMIN" },
      { amount: 100000 }
    ),
    (error) => {
      assert.equal(error.status, 403);
      assert.equal(
        error.message,
        "Access denied: only the owner can edit or cancel this request"
      );
      return true;
    }
  );
});

test("decided requests are locked before update-body validation", async (context) => {
  const ownerId = "665f1c2e8a1b2c3d4e5f6a7b";
  context.mock.method(Request, "findById", async () => ({
    user: ownerId,
    status: "APPROVED"
  }));

  await assert.rejects(
    updateRequest(
      "665f1c2e8a1b2c3d4e5f6a01",
      { _id: ownerId, role: "USER" },
      { status: "REJECTED" }
    ),
    (error) => {
      assert.equal(error.status, 409);
      assert.equal(
        error.message,
        "Request is already APPROVED and cannot be changed"
      );
      return true;
    }
  );
});
