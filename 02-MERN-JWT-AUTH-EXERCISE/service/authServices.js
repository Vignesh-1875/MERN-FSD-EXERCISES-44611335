const User = require("../model/userSchema");

const createError = (status, message, errors) => {
  const error = new Error(message);
  error.status = status;
  if (errors) error.errors = errors;
  return error;
};

const register = async (body = {}) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    body = {};
  }

  const user = await User.create({
    name: body.name,
    email: body.email,
    password: body.password,
    age: body.age,
    role: "USER"
  });
  return user;
};

const login = async (email, password) => {
  if (!email || !password) {
    throw createError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: String(email).trim().toLowerCase() })
    .select("+password");
  if (!user) {
    throw createError(404, "User not found with this email");
  }

  const passwordMatches = await user.comparePassword(password);
  if (!passwordMatches) {
    throw createError(401, "Incorrect password");
  }

  return user;
};

module.exports = { register, login };
