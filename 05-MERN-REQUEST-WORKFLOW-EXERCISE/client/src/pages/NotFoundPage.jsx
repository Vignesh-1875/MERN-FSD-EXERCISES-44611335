import { Link } from "react-router";

function NotFoundPage() {
  return (
    <main className="simple-page">
      <p className="eyebrow">404 · NOT FOUND</p>
      <h1>Page not found</h1>
      <p className="muted">The address may be incorrect or the page may have moved.</p>
      <Link className="button button-primary" to="/">
        Go home
      </Link>
    </main>
  );
}

export default NotFoundPage;
