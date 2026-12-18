const mongoose = require("mongoose");
const User = require("../model/userSchema");
const Request = require("../model/requestSchema");

const createError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const validateId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createError(400, "Invalid user id");
  }
};

const getAllUsers = () => User.find().select("-password");

const getUserById = async (id) => {
  validateId(id);
  const user = await User.findById(id).select("-password");
  if (!user) throw createError(404, "User not found");
  return user;
};

const getUserRequests = async (id) => {
  validateId(id);
  const user = await User.findById(id).select("_id");
  if (!user) throw createError(404, "User not found");

  return Request.find({ user: id })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

const deleteUser = async (id) => {
  validateId(id);

  const user = await User.findById(id).select("_id role");
  if (!user) throw createError(404, "User not found");
  if (user.role === "ADMIN") {
    throw createError(403, "ADMIN account cannot be deleted");
  }

  const result = await Request.deleteMany({ user: id });
  await User.findByIdAndDelete(id);
  return result.deletedCount;
};

module.exports = { getAllUsers, getUserById, getUserRequests, deleteUser };
