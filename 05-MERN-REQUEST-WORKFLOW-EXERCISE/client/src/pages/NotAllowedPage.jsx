import { Link } from "react-router";

function NotAllowedPage() {
  return (
    <main className="simple-page">
      <p className="eyebrow">ACCESS RESTRICTED</p>
      <h1>Not allowed</h1>
      <p className="muted">This page is available to customer accounts only.</p>
      <Link className="button button-primary" to="/dashboard">
        Return to dashboard
      </Link>
    </main>
  );
}

export default NotAllowedPage;
