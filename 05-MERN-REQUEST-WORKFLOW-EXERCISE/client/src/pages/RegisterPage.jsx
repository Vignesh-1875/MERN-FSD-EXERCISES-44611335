import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { register } from "../api/authApi.js";
import Message from "../components/Message.jsx";
import { getErrorMessage, getErrorList } from "../utils/errors.js";
import { validateRegistration } from "../utils/validators.js";

function RegisterPage() {
  const navigate = useNavigate();
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
  });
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
    const validationErrors = validateRegistration(values);
    setFieldErrors(validationErrors);
    setMessage("");
    setErrors([]);
    if (Object.keys(validationErrors).length) return;

    setPending(true);
    try {
      const response = await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        age: Number(values.age),
      });
      navigate("/login", {
        replace: true,
        state: { notice: response.data.message },
      });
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
        <p className="eyebrow">GET STARTED</p>
        <h1>Create an account</h1>
        <p className="muted">Register as a customer to start a loan request.</p>
        <Message message={message} errors={errors} />
        <form className="form-grid" onSubmit={handleSubmit} noValidate>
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
          {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}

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
            Use uppercase, lowercase, and a special character.
          </span>
          {fieldErrors.password && (
            <span className="field-error">{fieldErrors.password}</span>
          )}

          <label htmlFor="age">Age</label>
          <input
            autoComplete="off"
            id="age"
            min="18"
            name="age"
            onChange={updateField}
            placeholder="18 or older"
            step="1"
            type="number"
            value={values.age}
          />
          {fieldErrors.age && <span className="field-error">{fieldErrors.age}</span>}

          <button className="button button-primary" disabled={pending} type="submit">
            {pending ? "Creating account…" : "Create account"}
          </button>
        </form>
        <p className="auth-footer">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}

export default RegisterPage;
