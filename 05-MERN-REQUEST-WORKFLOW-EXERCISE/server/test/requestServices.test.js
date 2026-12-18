const assert = require("node:assert/strict");
const test = require("node:test");
const mongoose = require("mongoose");
const Request = require("../model/requestSchema");
const { submitDraft } = require("../service/requestServices");

async function submitWithStaleDraft(fallbackRequest) {
  const originalFindOne = Request.findOne;
  const originalFindOneAndUpdate = Request.findOneAndUpdate;
  const requestId = new mongoose.Types.ObjectId();
  const userId = new mongoose.Types.ObjectId();
  const draft = {
    _id: requestId,
    status: "DRAFT",
    user: { equals: (id) => id.equals(userId) },
  };
  let reads = 0;

  Request.findOne = async () => {
    reads += 1;
    return reads === 1 ? draft : fallbackRequest;
  };
  Request.findOneAndUpdate = async (filter) => {
    assert.equal(filter.status, "DRAFT");
    return null;
  };

  try {
    await submitDraft(requestId.toString(), { _id: userId, role: "USER" });
    assert.fail("Expected stale submission to be rejected");
  } catch (error) {
    return error;
  } finally {
    Request.findOne = originalFindOne;
    Request.findOneAndUpdate = originalFindOneAndUpdate;
  }
}

test("a stale draft submission returns the documented conflict", async () => {
  const error = await submitWithStaleDraft({ status: "PENDING" });
  assert.equal(error.status, 409);
  assert.equal(error.message, "Only DRAFT requests can be submitted");
});

test("a draft deleted during submission returns not found", async () => {
  const error = await submitWithStaleDraft(null);
  assert.equal(error.status, 404);
  assert.equal(error.message, "Request not found");
});
