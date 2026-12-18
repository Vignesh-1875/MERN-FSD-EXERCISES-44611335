const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin({ email, password }) {
  const errors = {};

  if (!email.trim()) {
    errors.email = "Email is required.";
  } else if (!emailPattern.test(email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) errors.password = "Password is required.";
  return errors;
}

export function validateRegistration({ name, email, password, age }) {
  const errors = {};

  if (!name.trim()) errors.name = "Name is required.";
  if (!email.trim()) {
    errors.email = "Email is required.";
  } else if (!emailPattern.test(email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (!/[A-Z]/.test(password)) {
    errors.password = "Password must contain an uppercase letter.";
  } else if (!/[a-z]/.test(password)) {
    errors.password = "Password must contain a lowercase letter.";
  } else if (!/[^A-Za-z0-9]/.test(password)) {
    errors.password = "Password must contain a special character.";
  }

  const numericAge = Number(age);
  if (!age || !Number.isInteger(numericAge) || numericAge < 18) {
    errors.age = "Age must be a whole number of 18 or older.";
  }

  return errors;
}
