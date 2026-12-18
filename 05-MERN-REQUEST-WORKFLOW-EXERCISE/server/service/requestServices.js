const mongoose = require("mongoose");
const Request = require("../model/requestSchema");
const { httpError } = require("../utils/httpError");
const {
  editableFields,
  normalizeDraft,
  validateRemarks,
} = require("../utils/requestValidation");

const idPattern = /^[a-f\d]{24}$/i;

function validateId(id) {
  if (!idPattern.test(id)) {
    throw httpError(400, "Invalid request id");
  }
}

async function findRequest(id, actor, action = false) {
  validateId(id);
  const request = await Request.findOne({
    _id: new mongoose.Types.ObjectId(id),
    isDeleted: { $ne: true },
  });
  if (!request) throw httpError(404, "Request not found");

  if (actor.role === "ADMIN" && request.status === "DRAFT") {
    throw httpError(404, "Request not found");
  }

  if (actor.role === "USER" && !request.user.equals(actor._id)) {
    throw httpError(
      403,
      action
        ? "Access denied: only the owner can edit, submit, cancel or discard this request"
        : "Access denied: you can only access your own requests",
    );
  }

  return request;
}

async function populateRequest(request) {
  await request.populate([
    { path: "user", select: "name email role" },
    { path: "reviewedBy", select: "name email" },
  ]);
  return request;
}

async function updateInStatus(request, expectedStatus, fields, conflictMessage) {
  const updated = await Request.findOneAndUpdate(
    {
      _id: request._id,
      status: expectedStatus,
      isDeleted: { $ne: true },
    },
    { $set: fields },
    { new: true, runValidators: true },
  );
  if (updated) return updated;

  const current = await Request.findOne({
    _id: request._id,
    isDeleted: { $ne: true },
  });
  if (!current) throw httpError(404, "Request not found");
  throw httpError(409, conflictMessage);
}

function requireOwner(request, actor) {
  if (actor.role !== "USER" || !request.user.equals(actor._id)) {
    throw httpError(
      403,
      "Access denied: only the owner can edit, submit, cancel or discard this request",
    );
  }
}

function validateDraftBody(body, partial) {
  if (partial) {
    const keys = Object.keys(body || {});
    if (keys.length === 0) {
      throw httpError(400, "No fields provided to update");
    }
    if (keys.some((key) => !editableFields.includes(key))) {
      throw httpError(
        400,
        "Only loanType, amount, tenureMonths and purpose can be edited",
      );
    }
  }

  const result = normalizeDraft(body, partial);
  if (result.errors.length > 0) {
    throw httpError(400, "Validation failed", result.errors);
  }
  return result.fields;
}

async function createDraft(body, userId) {
  const fields = validateDraftBody(body);
  return Request.create({ ...fields, user: userId, status: "DRAFT" });
}

async function listMine(userId) {
  return Request.find({
    user: userId,
    isDeleted: { $ne: true },
  }).sort({ createdAt: -1 });
}

async function listAll() {
  return Request.find({
    status: { $ne: "DRAFT" },
    isDeleted: { $ne: true },
  })
    .populate("user", "name email role")
    .sort({ createdAt: -1 });
}

async function getOne(id, actor) {
  return populateRequest(await findRequest(id, actor));
}

async function editDraft(id, actor, body) {
  const request = await findRequest(id, actor, true);
  requireOwner(request, actor);
  if (request.status !== "DRAFT") {
    throw httpError(409, "Only DRAFT requests can be edited");
  }

  const fields = validateDraftBody(body, true);
  const updated = await updateInStatus(
    request,
    "DRAFT",
    fields,
    "Only DRAFT requests can be edited",
  );
  return populateRequest(updated);
}

async function submitDraft(id, actor) {
  const request = await findRequest(id, actor, true);
  requireOwner(request, actor);
  if (request.status !== "DRAFT") {
    throw httpError(409, "Only DRAFT requests can be submitted");
  }

  const updated = await updateInStatus(
    request,
    "DRAFT",
    { status: "PENDING", submittedAt: new Date() },
    "Only DRAFT requests can be submitted",
  );
  return populateRequest(updated);
}

async function discardDraft(id, actor) {
  const request = await findRequest(id, actor, true);
  requireOwner(request, actor);
  if (request.status !== "DRAFT") {
    throw httpError(409, "Only DRAFT requests can be discarded");
  }

  return updateInStatus(
    request,
    "DRAFT",
    { isDeleted: true, deletedAt: new Date() },
    "Only DRAFT requests can be discarded",
  );
}

async function cancelPending(id, actor) {
  const request = await findRequest(id, actor, true);
  requireOwner(request, actor);
  if (request.status !== "PENDING") {
    throw httpError(409, "Only PENDING requests can be cancelled");
  }

  const updated = await updateInStatus(
    request,
    "PENDING",
    { status: "CANCELLED" },
    "Only PENDING requests can be cancelled",
  );
  return populateRequest(updated);
}

async function decidePending(id, actor, body = {}) {
  const request = await findRequest(id, actor, true);
  if (request.status !== "PENDING") {
    throw httpError(409, "Only PENDING requests can be approved or rejected");
  }

  const { status, remarks } = body;
  if (status !== "APPROVED" && status !== "REJECTED") {
    throw httpError(400, "Status must be APPROVED or REJECTED");
  }
  const remarkResult = validateRemarks(remarks, status === "REJECTED");
  if (remarkResult.message) throw httpError(400, remarkResult.message);
  if (remarkResult.errors) {
    throw httpError(400, "Validation failed", remarkResult.errors);
  }

  const updated = await updateInStatus(
    request,
    "PENDING",
    {
      status,
      reviewedBy: actor._id,
      reviewedAt: new Date(),
      remarks: remarkResult.remarks,
    },
    "Only PENDING requests can be approved or rejected",
  );
  return populateRequest(updated);
}

module.exports = {
  createDraft,
  listMine,
  listAll,
  getOne,
  editDraft,
  submitDraft,
  discardDraft,
  cancelPending,
  decidePending,
};
