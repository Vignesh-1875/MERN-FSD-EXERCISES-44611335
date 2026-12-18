import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router";
import { getAllRequests, getMyRequests } from "../api/requestApi.js";
import Message from "../components/Message.jsx";
import PageFrame from "../components/PageFrame.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import Loading from "../components/Loading.jsx";
import { useAuth } from "../context/useAuth.js";
import { formatDate } from "../utils/dates.js";
import { getErrorMessage } from "../utils/errors.js";

const userStatuses = ["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];
const adminStatuses = ["PENDING", "APPROVED", "REJECTED", "CANCELLED"];

function formatAmount(amount) {
  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 0,
  }).format(amount);
}

function RequestsPage() {
  const { user } = useAuth();
  const location = useLocation();
  const isAdmin = user.role === "ADMIN";
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRequests = useCallback(
    () => (isAdmin ? getAllRequests() : getMyRequests()),
    [isAdmin],
  );

  useEffect(() => {
    let active = true;
    fetchRequests()
      .then((response) => {
        if (!active) return;
        setRequests(response.data.data);
        setError("");
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchRequests]);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetchRequests();
      setRequests(response.data.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [fetchRequests]);

  const visibleRequests = useMemo(
    () =>
      filter === "ALL"
        ? requests
        : requests.filter((request) => request.status === filter),
    [filter, requests],
  );
  const statuses = isAdmin ? adminStatuses : userStatuses;

  return (
    <PageFrame>
      <div className="page-title-row">
        <div>
          <p className="eyebrow">LOAN WORKFLOW</p>
          <h1>{isAdmin ? "All requests" : "My requests"}</h1>
          <p className="muted">
            {isAdmin
              ? "Review submitted applications and record decisions."
              : "Track drafts, submissions, and decisions in one place."}
          </p>
        </div>
        {!isAdmin && (
          <Link className="button button-primary" to="/requests/new">
            + New request
          </Link>
        )}
      </div>

      {location.state?.notice && (
        <Message message={location.state.notice} tone="success" />
      )}
      {location.state?.backendMessage && (
        <Message message={location.state.backendMessage} tone="success" />
      )}
      <Message message={error} />

      <div className="list-toolbar">
        <label htmlFor="statusFilter">Filter by status</label>
        <select
          id="statusFilter"
          onChange={(event) => setFilter(event.target.value)}
          value={filter}
        >
          <option value="ALL">All statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        <button
          className="button button-secondary"
          disabled={loading}
          onClick={loadRequests}
          type="button"
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {loading ? (
        <Loading label="Loading requests…" />
      ) : error ? (
        <section className="empty-state">
          <h2>Requests unavailable</h2>
          <p className="muted">Try refreshing when your connection is back.</p>
          <button
            className="button button-primary"
            onClick={loadRequests}
            type="button"
          >
            Try again
          </button>
        </section>
      ) : visibleRequests.length === 0 ? (
        <section className="empty-state">
          <div className="empty-icon" aria-hidden="true">↗</div>
          <h2>No requests yet.</h2>
          <p className="muted">
            {filter === "ALL"
              ? isAdmin
                ? "There are no submitted requests to review."
                : "Start with a draft. You can edit it before submitting."
              : `No ${filter.toLowerCase()} requests found.`}
          </p>
          {!isAdmin && filter === "ALL" && (
            <Link className="button button-primary" to="/requests/new">
              Create a request
            </Link>
          )}
        </section>
      ) : (
        <div className="table-scroll">
          <table className="request-table">
            <thead>
              <tr>
                <th>Loan type</th>
                <th>Amount</th>
                <th>Tenure</th>
                <th>Status</th>
                <th>Created</th>
                {isAdmin && <th>Requester</th>}
              </tr>
            </thead>
            <tbody>
              {visibleRequests.map((request) => (
                <tr key={request._id}>
                  <td>
                    <Link className="request-link" to={`/requests/${request._id}`}>
                      {request.loanType}
                    </Link>
                  </td>
                  <td>{formatAmount(request.amount)}</td>
                  <td>{request.tenureMonths} months</td>
                  <td><StatusBadge status={request.status} /></td>
                  <td>{formatDate(request.createdAt)}</td>
                  {isAdmin && (
                    <td>
                      <span className="requester-name">{request.user?.name}</span>
                      <span className="requester-email">{request.user?.email}</span>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PageFrame>
  );
}

export default RequestsPage;
