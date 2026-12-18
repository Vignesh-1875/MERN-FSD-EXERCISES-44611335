const mongoose = require("mongoose");
const User = require("../model/userSchema");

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

const updateUser = async (id, body = {}) => {
  validateId(id);

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw createError(400, "No fields provided to update");
  }

  const fields = ["name", "email", "password", "age", "role"];
  const updates = Object.fromEntries(
    Object.entries(body).filter(([field]) => fields.includes(field))
  );

  if (Object.keys(updates).length === 0) {
    throw createError(400, "No fields provided to update");
  }

  const user = await User.findById(id);
  if (!user) throw createError(404, "User not found");

  Object.assign(user, updates);
  await user.save();
  return user;
};

const deleteUser = async (id) => {
  validateId(id);
  const user = await User.findByIdAndDelete(id);
  if (!user) throw createError(404, "User not found");
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
