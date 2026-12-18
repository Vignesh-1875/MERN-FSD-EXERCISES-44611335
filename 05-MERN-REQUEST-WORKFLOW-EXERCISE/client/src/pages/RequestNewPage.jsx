import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { createRequest } from "../api/requestApi.js";
import Message from "../components/Message.jsx";
import PageFrame from "../components/PageFrame.jsx";
import RequestFields from "../components/RequestFields.jsx";
import { getErrorList, getErrorMessage } from "../utils/errors.js";
import { validateRequest } from "../utils/validators.js";

const emptyValues = {
  loanType: "",
  amount: "",
  tenureMonths: "",
  purpose: "",
};

function RequestNewPage() {
  const navigate = useNavigate();
  const [values, setValues] = useState(emptyValues);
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
    const validationErrors = validateRequest(values);
    setFieldErrors(validationErrors);
    setMessage("");
    setErrors([]);
    if (Object.keys(validationErrors).length) {
      setMessage("Please correct the highlighted fields.");
      return;
    }

    setPending(true);
    try {
      const response = await createRequest({
        loanType: values.loanType,
        amount: Number(values.amount),
        tenureMonths: Number(values.tenureMonths),
        purpose: values.purpose.trim(),
      });
      navigate(`/requests/${response.data.data._id}`, {
        replace: true,
        state: {
          successMessage: response.data.message,
          notice: "Draft saved. Submit it when you are ready.",
        },
      });
    } catch (requestError) {
      setMessage(getErrorMessage(requestError));
      setErrors(getErrorList(requestError));
    } finally {
      setPending(false);
    }
  }

  return (
    <PageFrame>
      <div className="page-title-row">
        <div>
          <p className="eyebrow">NEW APPLICATION</p>
          <h1>Start a loan request</h1>
          <p className="muted">Save a draft now and submit it when you’re ready.</p>
        </div>
        <Link className="button button-secondary" to="/requests">Back to requests</Link>
      </div>

      <section className="form-card">
        <Message message={message} errors={errors} />
        <form className="form-grid request-form" onSubmit={handleSubmit} noValidate>
          <RequestFields
            errors={fieldErrors}
            onChange={updateField}
            values={values}
            disabled={pending}
          />
          <div className="form-actions">
            <button className="button button-primary" disabled={pending} type="submit">
              {pending ? "Saving draft…" : "Save as draft"}
            </button>
            <Link className="button button-secondary" to="/requests">Cancel</Link>
          </div>
        </form>
      </section>
    </PageFrame>
  );
}

export default RequestNewPage;
