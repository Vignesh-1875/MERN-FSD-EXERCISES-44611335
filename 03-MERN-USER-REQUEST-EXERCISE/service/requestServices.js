const mongoose = require("mongoose");
const Request = require("../model/requestSchema");

const editableFields = ["loanType", "amount", "tenureMonths", "purpose"];
const safePopulation = [
  { path: "user", select: "name email role" },
  { path: "reviewedBy", select: "name email" }
];

const createError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const validateId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createError(400, "Invalid request id");
  }
};

const ensurePending = (request) => {
  if (request.status !== "PENDING") {
    throw createError(
      409,
      `Request is already ${request.status} and cannot be changed`
    );
  }
};

const findRequest = async (id) => {
  validateId(id);
  const request = await Request.findById(id);
  if (!request) throw createError(404, "Request not found");
  return request;
};

const ensureOwner = (request, user) => {
  if (String(request.user) !== String(user._id)) {
    throw createError(
      403,
      "Access denied: you can only access your own requests"
    );
  }
};

const ensureOwnerCanChange = (request, user) => {
  if (user.role !== "USER" || String(request.user) !== String(user._id)) {
    throw createError(
      403,
      "Access denied: only the owner can edit or cancel this request"
    );
  }
};

const createRequest = async (userId, body = {}) => {
  const input = body && typeof body === "object" && !Array.isArray(body)
    ? body
    : {};

  return Request.create({
    user: userId,
    loanType: input.loanType,
    amount: input.amount,
    tenureMonths: input.tenureMonths,
    purpose: input.purpose
  });
};

const getMyRequests = (userId) => Request.find({ user: userId })
  .populate(safePopulation);

const getAllRequests = () => Request.find().populate(safePopulation);

const getRequestById = async (id, currentUser) => {
  const request = await findRequest(id);
  if (currentUser.role !== "ADMIN") ensureOwner(request, currentUser);
  await request.populate(safePopulation);
  return request;
};

const updateRequest = async (id, currentUser, body) => {
  const request = await findRequest(id);
  ensureOwnerCanChange(request, currentUser);
  ensurePending(request);

  if (!body || typeof body !== "object" || Array.isArray(body) ||
      Object.keys(body).length === 0) {
    throw createError(400, "No fields provided to update");
  }

  const keys = Object.keys(body);
  if (keys.some((key) => !editableFields.includes(key))) {
    throw createError(
      400,
      "Only loanType, amount, tenureMonths and purpose can be edited"
    );
  }

  Object.assign(request, body);
  await request.save();
  return request;
};

const cancelRequest = async (id, currentUser) => {
  const request = await findRequest(id);
  ensureOwnerCanChange(request, currentUser);
  ensurePending(request);

  request.status = "CANCELLED";
  await request.save();
  return request;
};

const decideRequest = async (id, admin, body = {}) => {
  const request = await findRequest(id);
  ensurePending(request);

  const status = body && typeof body === "object" && !Array.isArray(body)
    ? body.status
    : undefined;
  if (status !== "APPROVED" && status !== "REJECTED") {
    throw createError(400, "Status must be APPROVED or REJECTED");
  }

  const remarks = body.remarks;
  if (status === "REJECTED" &&
      (typeof remarks !== "string" || !remarks.trim())) {
    throw createError(400, "Remarks are required when rejecting a request");
  }

  request.status = status;
  request.reviewedBy = admin._id;
  request.reviewedAt = new Date();
  if (remarks !== undefined) request.remarks = remarks;
  await request.save();
  return request;
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequest,
  cancelRequest,
  decideRequest
};
