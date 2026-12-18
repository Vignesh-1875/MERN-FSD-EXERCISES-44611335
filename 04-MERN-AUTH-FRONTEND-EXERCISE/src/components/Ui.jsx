export function LoadingScreen() {
  return (
    <main className="loading-screen" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>Checking your session…</span>
    </main>
  );
}

export function FormError({ message, errors = [] }) {
  if (!message && errors.length === 0) return null;

  return (
    <div className="notice notice-error" role="alert">
      {message && <p>{message}</p>}
      {errors.length > 0 && (
        <ul>
          {errors.map((error, index) => (
            <li key={`${error}-${index}`}>{error}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AuthLayout({ title, subtitle, children, sessionError }) {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="brand-mark" aria-hidden="true">
          U
        </div>
        <p className="eyebrow">MERN AUTH</p>
        <h1>{title}</h1>
        <p className="muted">{subtitle}</p>
        {sessionError && (
          <FormError
            message={`Unable to restore your session: ${sessionError}`}
          />
        )}
        {children}
      </section>
      <p className="page-footnote">Secure access to your account</p>
    </main>
  );
}
