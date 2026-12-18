const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");
const { httpError, asyncRoute } = require("../utils/httpError");

const protect = asyncRoute(async (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) throw httpError(401, "Not authorized, please login");

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw httpError(401, "Token expired, please login again");
    }
    if (error.name === "JsonWebTokenError") {
      throw httpError(401, "Invalid token");
    }
    throw error;
  }

  const user = await User.findById(payload.id);
  if (!user) throw httpError(401, "User no longer exists");
  req.user = user;
  next();
});

function requireRole(role) {
  return (req, res, next) => {
    if (req.user?.role !== role) {
      return next(httpError(403, `Access denied: ${role} role required`));
    }
    next();
  };
}

module.exports = { protect, requireRole };
