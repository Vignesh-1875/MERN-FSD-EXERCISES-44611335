const errorMiddleware = (error, req, res, next) => {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Email already exists"
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: Object.values(error.errors).map((item) => item.message)
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: [error.message]
    });
  }

  const status = error.status || error.statusCode || 500;
  const response = {
    success: false,
    message: status === 500 ? "Internal server error" : error.message
  };

  if (status === 400 && error.errors) {
    response.errors = error.errors;
  }

  res.status(status).json(response);
};

module.exports = errorMiddleware;
