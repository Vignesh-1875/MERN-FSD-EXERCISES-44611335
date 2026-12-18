import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import {
  cancelRequest,
  decideRequest,
  discardRequest,
  getRequest,
  submitRequest,
  updateDraft,
} from "../api/requestApi.js";
import ConfirmInline from "../components/ConfirmInline.jsx";
import Message from "../components/Message.jsx";
import PageFrame from "../components/PageFrame.jsx";
import RequestFields from "../components/RequestFields.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import Loading from "../components/Loading.jsx";
import { useAuth } from "../context/useAuth.js";
import { formatDate } from "../utils/dates.js";
import { getErrorList, getErrorMessage } from "../utils/errors.js";
import { validateRemarks, validateRequest } from "../utils/validators.js";

const editableFields = ["loanType", "amount", "tenureMonths", "purpose"];
const actionNames = ["edit", "submit", "discard", "cancel", "approve", "reject"];

function requestToForm(request) {
  return {
    loanType: request.loanType,
    amount: String(request.amount),
    tenureMonths: String(request.tenureMonths),
    purpose: request.purpose,
  };
}

function formatAmount(amount) {
  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 0,
  }).format(amount);
}

function RequestDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [requestState, setRequestState] = useState(null);
  const [loadErrorState, setLoadErrorState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(
    location.state?.successMessage || "",
  );
  const [actionError, setActionError] = useState("");
  const [actionErrors, setActionErrors] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [formValues, setFormValues] = useState({
    loanType: "",
    amount: "",
    tenureMonths: "",
    purpose: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [remarks, setRemarks] = useState("");
  const [remarksError, setRemarksError] = useState("");
  const [confirmAction, setConfirmAction] = useState("");
  const [actionStates, setActionStates] = useState(
    Object.fromEntries(actionNames.map((name) => [name, "idle"])),
  );
  const request =
    requestState?.id === id ? requestState.data : null;
  const loadError =
    loadErrorState?.id === id ? loadErrorState.message : "";

  const isBusy = useMemo(
    () => Object.values(actionStates).some((state) => state === "running"),
    [actionStates],
  );

  const fetchRequestData = useCallback(
    (signal) => getRequest(id, signal ? { signal } : undefined),
    [id],
  );

  const applyRequest = useCallback(
    (data) => {
      setRequestState({ id, data });
      setLoadErrorState({ id, message: "" });
      setFormValues(requestToForm(data));
    },
    [id],
  );

  const fetchRequest = useCallback(async () => {
    try {
      const response = await fetchRequestData();
      applyRequest(response.data.data);
    } catch (error) {
      setLoadErrorState({ id, message: getErrorMessage(error) });
    } finally {
      setLoading(false);
    }
  }, [applyRequest, fetchRequestData, id]);

  useEffect(() => {
    const controller = new AbortController();
    fetchRequestData(controller.signal)
      .then((response) => {
        applyRequest(response.data.data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLoadErrorState({ id, message: getErrorMessage(error) });
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [applyRequest, fetchRequestData, id]);

  async function runAction(name, action) {
    setActionStates((current) => ({ ...current, [name]: "running" }));
    setActionMessage("");
    setActionError("");
    setActionErrors([]);

    try {
      const response = await action();
      const successMessage = response.data.message;
      setActionStates((current) => ({ ...current, [name]: "done" }));
      setActionMessage(successMessage);
      setConfirmAction("");

      if (name === "discard") {
        navigate("/requests", {
          replace: true,
          state: {
            backendMessage: successMessage,
            notice: "Draft discarded.",
          },
        });
        return;
      }

      if (name === "edit") setEditMode(false);
      await fetchRequest();
    } catch (error) {
      setActionStates((current) => ({ ...current, [name]: "failed" }));
      setActionError(getErrorMessage(error));
      setActionErrors(getErrorList(error));
      if (error.response?.status === 409) {
        setEditMode(false);
        setConfirmAction("");
        await fetchRequest();
      } else if (error.response?.status === 404) {
        setRequestState({ id, data: null });
        setLoadErrorState({ id, message: getErrorMessage(error) });
      }
    }
  }

  async function saveEdit(event) {
    event.preventDefault();
    const validationErrors = validateRequest(formValues);
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setActionError("Please correct the highlighted fields.");
      return;
    }

    const fields = Object.fromEntries(
      editableFields.map((field) => [
        field,
        field === "amount" || field === "tenureMonths"
          ? Number(formValues[field])
          : formValues[field].trim(),
      ]),
    );
    await runAction("edit", () => updateDraft(id, fields));
  }

  function setConfirm(name) {
    setActionError("");
    setActionErrors([]);
    setConfirmAction(name);
  }

  async function decide(status) {
    const required = status === "REJECTED";
    const validationMessage = validateRemarks(remarks, required);
    setRemarksError(validationMessage);
    if (validationMessage) return;

    const actionName = status === "APPROVED" ? "approve" : "reject";
    await runAction(actionName, () =>
      decideRequest(id, { status, remarks: remarks.trim() }),
    );
  }

  const isOwner =
    user.role === "USER" &&
    String(request?.user?._id) === String(user._id);
  const isAdmin = user.role === "ADMIN";
  const isDraft = request?.status === "DRAFT";
  const isPending = request?.status === "PENDING";

  if (!request && !loadError) {
    return (
      <PageFrame>
        <Loading label="Loading request…" />
      </PageFrame>
    );
  }

  if (loadError && !request) {
    return (
      <PageFrame>
        <section className="error-state">
          <p className="eyebrow">REQUEST UNAVAILABLE</p>
          <h1>We couldn’t open this request</h1>
          <Message message={loadError} />
          <Link className="button button-primary" to="/requests">
            Back to requests
          </Link>
        </section>
      </PageFrame>
    );
  }

  if (!request) return null;

  return (
    <PageFrame>
      <div className="page-title-row">
        <div>
          <Link className="back-link" to="/requests">← Back to requests</Link>
          <p className="eyebrow">REQUEST DETAILS</p>
          <h1>{request.loanType} loan request</h1>
          <div className="title-meta">
            <StatusBadge status={request.status} />
            <span>Created {formatDate(request.createdAt)}</span>
          </div>
        </div>
        <button
          className="button button-secondary"
          disabled={loading || isBusy}
          onClick={() => {
            setLoading(true);
            setLoadErrorState(null);
            fetchRequest();
          }}
          type="button"
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {location.state?.notice && (
        <Message message={location.state.notice} tone="success" />
      )}
      {actionMessage && <Message message={actionMessage} tone="success" />}
      <Message message={loadError} />
      <Message message={actionError} errors={actionErrors} />

      <section className="detail-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">APPLICATION</p>
            <h2>Request information</h2>
          </div>
          {isAdmin && request.user && (
            <div className="requester-card">
              <span className="avatar" aria-hidden="true">
                {request.user.name?.charAt(0)?.toUpperCase()}
              </span>
              <span>
                <strong>{request.user.name}</strong>
                <small>{request.user.email}</small>
              </span>
            </div>
          )}
        </div>

        {editMode ? (
          <form className="form-grid edit-form" onSubmit={saveEdit} noValidate>
            <RequestFields
              errors={fieldErrors}
              onChange={(event) => {
                const { name, value } = event.target;
                setFormValues((current) => ({ ...current, [name]: value }));
                setFieldErrors((current) => ({ ...current, [name]: "" }));
              }}
              values={formValues}
              disabled={isBusy}
            />
            <div className="form-actions">
              <button
                className="button button-primary"
                disabled={isBusy}
                type="submit"
              >
                {actionStates.edit === "running" ? "Saving…" : "Save changes"}
              </button>
              <button
                className="button button-secondary"
                disabled={isBusy}
                onClick={() => {
                  setEditMode(false);
                  setFormValues(requestToForm(request));
                  setFieldErrors({});
                }}
                type="button"
              >
                Cancel edit
              </button>
            </div>
          </form>
        ) : (
          <dl className="detail-grid">
            <div><dt>Loan type</dt><dd>{request.loanType}</dd></div>
            <div><dt>Amount</dt><dd>{formatAmount(request.amount)}</dd></div>
            <div><dt>Tenure</dt><dd>{request.tenureMonths} months</dd></div>
            <div><dt>Created</dt><dd>{formatDate(request.createdAt)}</dd></div>
            <div><dt>Submitted</dt><dd>{formatDate(request.submittedAt)}</dd></div>
            {!isAdmin && request.user && (
              <div>
                <dt>Requester</dt>
                <dd>{request.user.name} · {request.user.email}</dd>
              </div>
            )}
            <div className="detail-wide">
              <dt>Purpose</dt>
              <dd className="purpose-copy">{request.purpose}</dd>
            </div>
            {request.reviewedBy && (
              <>
                <div>
                  <dt>Reviewed by</dt>
                  <dd>{request.reviewedBy.name}</dd>
                </div>
                <div>
                  <dt>Reviewed at</dt>
                  <dd>{formatDate(request.reviewedAt)}</dd>
                </div>
              </>
            )}
            {request.remarks && (
              <div className="detail-wide">
                <dt>Remarks</dt>
                <dd className="purpose-copy">{request.remarks}</dd>
              </div>
            )}
          </dl>
        )}
      </section>

      {!editMode && (isOwner && isDraft || isOwner && isPending || isAdmin && isPending) && (
        <section className="detail-card action-card">
          <p className="eyebrow">AVAILABLE ACTIONS</p>
          <h2>
            {isDraft ? "Complete your draft" : isAdmin ? "Review this request" : "Manage your submission"}
          </h2>

          {isOwner && isDraft && (
            <div className="action-group">
              {confirmAction === "submit" ? (
                <ConfirmInline
                  confirmLabel="Submit request"
                  disabled={isBusy}
                  onCancel={() => setConfirmAction("")}
                  onConfirm={() => runAction("submit", () => submitRequest(id))}
                  question="After submitting you cannot edit. Continue?"
                />
              ) : null}
              {confirmAction === "discard" ? (
                <ConfirmInline
                  confirmLabel="Discard draft"
                  disabled={isBusy}
                  onCancel={() => setConfirmAction("")}
                  onConfirm={() => runAction("discard", () => discardRequest(id))}
                  question="Discard this draft? It will be hidden and cannot be restored."
                />
              ) : null}
              {!confirmAction && (
                <div className="action-buttons">
                  <button
                    className="button button-secondary"
                    disabled={isBusy}
                    onClick={() => {
                      setFormValues(requestToForm(request));
                      setFieldErrors({});
                      setEditMode(true);
                    }}
                    type="button"
                  >
                    Edit draft
                  </button>
                  <button
                    className="button button-primary"
                    disabled={isBusy}
                    onClick={() => setConfirm("submit")}
                    type="button"
                  >
                    Submit
                  </button>
                  <button
                    className="button button-danger"
                    disabled={isBusy}
                    onClick={() => setConfirm("discard")}
                    type="button"
                  >
                    Discard
                  </button>
                </div>
              )}
            </div>
          )}

          {isOwner && isPending && (
            <div className="action-group">
              {confirmAction === "cancel" ? (
                <ConfirmInline
                  confirmLabel="Cancel request"
                  disabled={isBusy}
                  onCancel={() => setConfirmAction("")}
                  onConfirm={() => runAction("cancel", () => cancelRequest(id))}
                  question="Cancel this submitted request?"
                />
              ) : (
                <button
                  className="button button-danger"
                  disabled={isBusy}
                  onClick={() => setConfirm("cancel")}
                  type="button"
                >
                  Cancel request
                </button>
              )}
            </div>
          )}

          {isAdmin && isPending && (
            <div className="review-actions">
              <label htmlFor="remarks">Remarks (required to reject, max 300 characters)</label>
              <textarea
                id="remarks"
                maxLength="300"
                onChange={(event) => {
                  setRemarks(event.target.value);
                  setRemarksError("");
                }}
                placeholder="Add decision remarks"
                rows="3"
                value={remarks}
              />
              <span className="field-hint">{remarks.length}/300 characters</span>
              {remarksError && <span className="field-error">{remarksError}</span>}
              <div className="action-buttons">
                {confirmAction === "approve" ? (
                  <ConfirmInline
                    confirmLabel="Approve"
                    disabled={isBusy}
                    onCancel={() => setConfirmAction("")}
                    onConfirm={() => decide("APPROVED")}
                    question="Approve this request?"
                  />
                ) : (
                  <button
                    className="button button-primary"
                    disabled={isBusy || Boolean(confirmAction)}
                    onClick={() => setConfirm("approve")}
                    type="button"
                  >
                    Approve
                  </button>
                )}
                {confirmAction === "reject" ? (
                  <ConfirmInline
                    confirmLabel="Reject"
                    disabled={isBusy}
                    onCancel={() => setConfirmAction("")}
                    onConfirm={() => decide("REJECTED")}
                    question="Reject this request?"
                  />
                ) : (
                  <button
                    className="button button-danger"
                    disabled={isBusy || Boolean(confirmAction)}
                    onClick={() => setConfirm("reject")}
                    type="button"
                  >
                    Reject
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      )}
    </PageFrame>
  );
}

export default RequestDetailPage;
