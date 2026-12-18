const authServices = require("../service/authServices");
const { generateToken, cookieOptions } = require("../utils/generateToken");
const { asyncRoute } = require("../utils/httpError");

function publicUser(user) {
  const value = user.toObject();
  delete value.password;
  return value;
}

const register = asyncRoute(async (req, res) => {
  const user = await authServices.register(req.body);
  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: publicUser(user),
  });
});

const login = asyncRoute(async (req, res) => {
  const user = await authServices.login(req.body?.email, req.body?.password);
  res.cookie("token", generateToken(user._id), cookieOptions());
  res.status(200).json({
    success: true,
    message: "Login successful",
    data: publicUser(user),
  });
});

const logout = (req, res) => {
  const clearOptions = cookieOptions();
  delete clearOptions.maxAge;
  res.clearCookie("token", clearOptions);
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

const getCurrentUser = (req, res) => {
  res.status(200).json({
    success: true,
    data: publicUser(req.user),
  });
};

module.exports = { register, login, logout, getCurrentUser };
