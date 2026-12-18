const User = require("../model/userSchema");
const { httpError } = require("../utils/httpError");

async function register(body = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw httpError(400, "Validation failed", ["Request body must be an object"]);
  }

  const user = await User.create({
    name: body.name,
    email: body.email,
    password: body.password,
    age: body.age,
    role: "USER",
  });
  return user;
}

async function login(email, password) {
  if (!email || !password) {
    throw httpError(400, "Email and password are required");
  }

  const user = await User.findOne({
    email: String(email).trim().toLowerCase(),
  }).select("+password");
  if (!user) {
    throw httpError(404, "User not found with this email");
  }

  if (!(await user.comparePassword(password))) {
    throw httpError(401, "Incorrect password");
  }
  return user;
}

module.exports = { register, login };
