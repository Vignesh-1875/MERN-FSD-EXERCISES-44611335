const mongoose = require("mongoose");
const User = require("../model/userSchema");

const createError = (status, message, errors) => {
  const error = new Error(message);
  error.status = status;
  if (errors) error.errors = errors;
  return error;
};

const requireValidId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createError(400, "Invalid user id");
  }
};

const addUser = async (userData) => {
  const user = await User.create(userData);
  return sanitizeUser(user);
};

const getAllUsers = async () => {
  return User.find().select("-password");
};

const getAUser = async (id) => {
  requireValidId(id);
  const user = await User.findById(id).select("-password");
  if (!user) throw createError(404, "User not found");
  return user;
};

const updateUser = async (id, updateData) => {
  requireValidId(id);

  if (!updateData || Object.keys(updateData).length === 0) {
    throw createError(400, "Validation failed", ["Request body must not be empty"]);
  }

  const allowedFields = ["name", "email", "password", "age", "role"];
  const updates = Object.fromEntries(
    Object.entries(updateData).filter(([key]) => allowedFields.includes(key))
  );

  if (Object.keys(updates).length === 0) {
    throw createError(400, "Validation failed", ["Request body must contain a valid user field"]);
  }

  const user = await User.findById(id);
  if (!user) throw createError(404, "User not found");

  Object.assign(user, updates);
  await user.save();
  return sanitizeUser(user);
};

const deleteUser = async (id) => {
  requireValidId(id);
  const user = await User.findByIdAndDelete(id);
  if (!user) throw createError(404, "User not found");
};

const sanitizeUser = (user) => {
  const data = user.toObject();
  delete data.password;
  return data;
};

module.exports = {
  addUser,
  getAllUsers,
  getAUser,
  updateUser,
  deleteUser
};
