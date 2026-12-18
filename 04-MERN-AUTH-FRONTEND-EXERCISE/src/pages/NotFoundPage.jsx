import { Link } from "react-router";

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <p className="eyebrow">404 · NOT FOUND</p>
      <h1>This page isn’t here.</h1>
      <p className="muted">The link may be incorrect or the page may have moved.</p>
      <Link className="button button-primary" to="/dashboard">
        Go to dashboard
      </Link>
    </main>
  );
}

export default NotFoundPage;
