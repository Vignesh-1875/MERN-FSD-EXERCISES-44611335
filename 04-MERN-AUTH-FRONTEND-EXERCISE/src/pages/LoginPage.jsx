import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../auth/useAuth.js";
import { AuthLayout, FormError } from "../components/Ui.jsx";
import { getApiErrorMessage, getApiValidationErrors } from "../utils/apiErrors.js";
import { validateLogin } from "../utils/validation.js";

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, sessionError } = useAuth();
  const [values, setValues] = useState({ email: "", password: "" });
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
    const validationErrors = validateLogin(values);
    setFieldErrors(validationErrors);
    setApiError("");
    setApiErrors([]);
    if (Object.keys(validationErrors).length > 0) return;

    setPending(true);
    try {
      await login(values);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setApiError(getApiErrorMessage(error));
      setApiErrors(getApiValidationErrors(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue to your account."
      sessionError={sessionError}
    >
      {location.state?.notice && (
        <div className="notice notice-success" role="status">
          {location.state.notice}
        </div>
      )}
      <FormError message={apiError} errors={apiErrors} />
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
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
          autoComplete="current-password"
          id="password"
          name="password"
          onChange={updateField}
          placeholder="Enter your password"
          type="password"
          value={values.password}
        />
        {fieldErrors.password && (
          <span className="field-error">{fieldErrors.password}</span>
        )}

        <button className="button button-primary" disabled={pending} type="submit">
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="auth-switch">
        Don’t have an account? <Link to="/register">Create one</Link>
      </p>
    </AuthLayout>
  );
}

export default LoginPage;
