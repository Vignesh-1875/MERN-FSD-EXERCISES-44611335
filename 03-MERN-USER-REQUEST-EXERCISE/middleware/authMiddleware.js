const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");

const createError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      throw createError(401, "Not authorized, please login");
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        throw createError(401, "Token expired, please login again");
      }
      throw createError(401, "Invalid token");
    }

    const user = await User.findById(payload.id).select("-password");
    if (!user) {
      throw createError(401, "User no longer exists");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(createError(
      403,
      `Access denied: ${roles.join(" or ")} role required`
    ));
  }
  next();
};

const ownProfileOrAdmin = (req, res, next) => {
  if (
    req.user.role !== "ADMIN" &&
    String(req.user._id) !== String(req.params.id)
  ) {
    return next(createError(
      403,
      "Access denied: you can only access your own profile"
    ));
  }
  next();
};

const preventUserRoleChange = (req, res, next) => {
  if (req.user.role !== "ADMIN" && req.body && Object.hasOwn(req.body, "role")) {
    return next(createError(403, "Only ADMIN can change a role"));
  }
  next();
};

module.exports = { protect, authorizeRoles, ownProfileOrAdmin, preventUserRoleChange };
