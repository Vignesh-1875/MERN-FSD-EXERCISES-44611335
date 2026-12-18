import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../auth/useAuth.js";
import { AuthLayout, FormError } from "../components/Ui.jsx";
import {
  getApiErrorMessage,
  getApiValidationErrors,
} from "../utils/apiErrors.js";
import { validateRegistration } from "../utils/validation.js";

const initialValues = { name: "", email: "", password: "", age: "" };

function RegisterPage() {
  const navigate = useNavigate();
  const { register, sessionError } = useAuth();
  const [values, setValues] = useState(initialValues);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [apiErrors, setApiErrors] = useState([]);
  const [pending, setPending] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setApiError("");
    setApiErrors([]);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateRegistration(values);
    setFieldErrors(validationErrors);
    setApiError("");
    setApiErrors([]);
    if (Object.keys(validationErrors).length > 0) return;

    setPending(true);
    try {
      await register({
        ...values,
        name: values.name.trim(),
        email: values.email.trim(),
        age: Number(values.age),
      });
      navigate("/login", {
        replace: true,
        state: { notice: "Account created. You can now sign in." },
      });
    } catch (error) {
      setApiError(getApiErrorMessage(error));
      setApiErrors(getApiValidationErrors(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="A few details and you’re ready to go."
      sessionError={sessionError}
    >
      <FormError message={apiError} errors={apiErrors} />
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="name">Full name</label>
        <input
          autoComplete="name"
          id="name"
          name="name"
          onChange={updateField}
          placeholder="Your name"
          type="text"
          value={values.name}
        />
        {fieldErrors.name && (
          <span className="field-error">{fieldErrors.name}</span>
        )}

        <label htmlFor="email">Email address</label>
        <input
          autoComplete="email"
          id="email"
          name="email"
          onChange={updateField}
          placeholder="you@example.com"
          type="email"
          value={values.email}
        />
        {fieldErrors.email && (
          <span className="field-error">{fieldErrors.email}</span>
        )}

        <label htmlFor="password">Password</label>
        <input
          autoComplete="new-password"
          id="password"
          name="password"
          onChange={updateField}
          placeholder="At least 8 characters"
          type="password"
          value={values.password}
        />
        <span className="field-hint">
          Include uppercase, lowercase, and a special character.
        </span>
        {fieldErrors.password && (
          <span className="field-error">{fieldErrors.password}</span>
        )}

        <label htmlFor="age">Age</label>
        <input
          id="age"
          min="18"
          name="age"
          onChange={updateField}
          placeholder="18 or older"
          type="number"
          value={values.age}
        />
        {fieldErrors.age && (
          <span className="field-error">{fieldErrors.age}</span>
        )}

        <button className="button button-primary" disabled={pending} type="submit">
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="auth-switch">
        Already registered? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}

export default RegisterPage;
