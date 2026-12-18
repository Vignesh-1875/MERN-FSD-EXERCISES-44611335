const authServices = require("../service/authServices");
const { generateToken, parseExpiryToMs } = require("../utils/generateToken");

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
  maxAge: parseExpiryToMs(process.env.JWT_EXPIRES_IN || "1d")
});

const publicUser = (user) => {
  const data = user.toObject();
  delete data.password;
  return data;
};

const register = async (req, res, next) => {
  try {
    const user = await authServices.register(req.body);
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const user = await authServices.login(req.body?.email, req.body?.password);
    const token = generateToken(user._id);
    res.cookie("token", token, cookieOptions());
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
};

const logout = (req, res) => {
  const { maxAge, ...clearOptions } = cookieOptions();
  res.clearCookie("token", clearOptions);
  res.status(200).json({
    success: true,
    message: "Logged out successfully"
  });
};

const getCurrentUser = (req, res) => {
  res.status(200).json({
    success: true,
    data: publicUser(req.user)
  });
};

module.exports = { register, login, logout, getCurrentUser };
