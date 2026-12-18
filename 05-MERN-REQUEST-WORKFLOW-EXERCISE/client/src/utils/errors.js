export function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    "Cannot reach the server. Please try again."
  );
}

export function getErrorList(error) {
  const errors = error.response?.data?.errors;
  return Array.isArray(errors) ? errors : [];
}
