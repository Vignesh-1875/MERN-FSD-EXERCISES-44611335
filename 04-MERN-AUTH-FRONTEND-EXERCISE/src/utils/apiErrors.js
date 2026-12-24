export function getApiErrorMessage(error) {
  if ([502, 503, 504].includes(error.response?.status)) {
    return "Cannot reach the server";
  }

  return (
    error.response?.data?.message ||
    (error.response
      ? "The request could not be completed."
      : "Cannot reach the server")
  );
}

export function getApiValidationErrors(error) {
  const errors = error.response?.data?.errors;
  return Array.isArray(errors) ? errors : [];
}
