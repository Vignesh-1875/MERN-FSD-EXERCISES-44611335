const loanTypes = new Set(["HOME", "PERSONAL", "EDUCATION", "VEHICLE"]);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRequest(values, partial = false) {
  const errors = {};

  if (!partial || Object.hasOwn(values, "loanType")) {
    if (!loanTypes.has(values.loanType)) {
      errors.loanType = "Choose a valid loan type.";
    }
  }

  if (!partial || Object.hasOwn(values, "amount")) {
    const amount =
      values.amount === "" || values.amount === null
        ? NaN
        : Number(values.amount);
    if (!Number.isFinite(amount) || amount < 10000 || amount > 10000000) {
      errors.amount = "Amount must be between 10,000 and 10,000,000.";
    }
  }

  if (!partial || Object.hasOwn(values, "tenureMonths")) {
    const tenure =
      values.tenureMonths === "" || values.tenureMonths === null
        ? NaN
        : Number(values.tenureMonths);
    if (!Number.isInteger(tenure) || tenure < 6 || tenure > 360) {
      errors.tenureMonths = "Tenure must be a whole number from 6 to 360.";
    }
  }

  if (!partial || Object.hasOwn(values, "purpose")) {
    const purpose =
      typeof values.purpose === "string" ? values.purpose.trim() : "";
    if (purpose.length < 10 || purpose.length > 200) {
      errors.purpose = "Purpose must be between 10 and 200 characters.";
    }
  }

  return errors;
}

export function validateRemarks(value, required) {
  const remarks = value.trim();
  if (required && !remarks) {
    return "Remarks are required when rejecting a request.";
  }
  if (remarks.length > 300) {
    return "Remarks must not exceed 300 characters.";
  }
  return "";
}

export function validateLogin(values) {
  const errors = {};
  const email = values.email.trim();
  if (!email) errors.email = "Email is required.";
  else if (!emailPattern.test(email)) errors.email = "Enter a valid email address.";
  if (!values.password) errors.password = "Password is required.";
  return errors;
}

export function validateRegistration(values) {
  const errors = {};
  const email = values.email.trim();

  if (!values.name.trim()) errors.name = "Name is required.";
  if (!email) errors.email = "Email is required.";
  else if (!emailPattern.test(email)) errors.email = "Enter a valid email address.";

  if (!values.password) errors.password = "Password is required.";
  else if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (!/[A-Z]/.test(values.password)) {
    errors.password = "Password must contain an uppercase letter.";
  } else if (!/[a-z]/.test(values.password)) {
    errors.password = "Password must contain a lowercase letter.";
  } else if (!/[^A-Za-z0-9]/.test(values.password)) {
    errors.password = "Password must contain a special character.";
  }

  const age = Number(values.age);
  if (!values.age || !Number.isInteger(age) || age < 18) {
    errors.age = "Age must be a whole number of 18 or older.";
  }
  return errors;
}
