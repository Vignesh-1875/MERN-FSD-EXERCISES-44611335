import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import Message from "../components/Message.jsx";
import { useAuth } from "../context/useAuth.js";
import { getErrorMessage, getErrorList } from "../utils/errors.js";
import { validateLogin } from "../utils/validators.js";

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, sessionError } = useAuth();
  const [values, setValues] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState([]);
  const [pending, setPending] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setMessage("");
    setErrors([]);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateLogin(values);
    setFieldErrors(validationErrors);
    setMessage("");
    setErrors([]);
    if (Object.keys(validationErrors).length) return;

    setPending(true);
    try {
      await signIn(values);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setMessage(getErrorMessage(error));
      setErrors(getErrorList(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="auth-brand" to="/login">
          <span className="wordmark-icon" aria-hidden="true">L</span>
          LoanDesk
        </Link>
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Sign in</h1>
        <p className="muted">Access your loan requests and account.</p>
        {location.state?.notice && (
          <Message message={location.state.notice} tone="success" />
        )}
        {sessionError && (
          <Message message={`Unable to restore your session: ${sessionError}`} />
        )}
        <Message message={message} errors={errors} />
        <form className="form-grid" onSubmit={handleSubmit} noValidate>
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
        <p className="auth-footer">
          New to LoanDesk? <Link to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}

export default LoginPage;
