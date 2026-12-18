function errorMiddleware(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Email already exists",
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: Object.values(error.errors).map((item) => item.message),
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: [error.message],
    });
  }

  const status = error.status || error.statusCode || 500;
  const body = {
    success: false,
    message: status === 500 ? "Internal server error" : error.message,
  };

  if (error.errors) body.errors = error.errors;
  if (error.type === "entity.parse.failed") {
    body.message = "Validation failed";
    body.errors = ["Invalid JSON body"];
  }

  res.status(error.type === "entity.parse.failed" ? 400 : status).json(body);
}

module.exports = errorMiddleware;
