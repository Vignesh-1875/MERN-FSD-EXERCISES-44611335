export function getApiErrorMessage(error) {
  return (
    error.response?.data?.message ||
    (error.response
      ? "The request could not be completed."
      : "Unable to reach the server. Check your connection and try again.")
  );
}

export function getApiValidationErrors(error) {
  const errors = error.response?.data?.errors;
  return Array.isArray(errors) ? errors : [];
}
