const loanTypes = ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"];

function RequestFields({ values, errors = {}, onChange, disabled = false }) {
  return (
    <>
      <label htmlFor="loanType">Loan type</label>
      <select
        disabled={disabled}
        id="loanType"
        name="loanType"
        onChange={onChange}
        value={values.loanType}
      >
        <option value="">Select a loan type</option>
        {loanTypes.map((loanType) => (
          <option key={loanType} value={loanType}>
            {loanType.charAt(0) + loanType.slice(1).toLowerCase()}
          </option>
        ))}
      </select>
      {errors.loanType && <span className="field-error">{errors.loanType}</span>}

      <label htmlFor="amount">Amount</label>
      <input
        disabled={disabled}
        id="amount"
        max="10000000"
        min="10000"
        name="amount"
        onChange={onChange}
        placeholder="10,000–10,000,000"
        step="1"
        type="number"
        value={values.amount}
      />
      {errors.amount && <span className="field-error">{errors.amount}</span>}

      <label htmlFor="tenureMonths">Tenure (months)</label>
      <input
        disabled={disabled}
        id="tenureMonths"
        max="360"
        min="6"
        name="tenureMonths"
        onChange={onChange}
        placeholder="6–360"
        step="1"
        type="number"
        value={values.tenureMonths}
      />
      {errors.tenureMonths && (
        <span className="field-error">{errors.tenureMonths}</span>
      )}

      <label htmlFor="purpose">Purpose</label>
      <textarea
        disabled={disabled}
        id="purpose"
        maxLength="200"
        minLength="10"
        name="purpose"
        onChange={onChange}
        placeholder="Tell us what the loan will be used for"
        rows="4"
        value={values.purpose}
      />
      <span className="field-hint">{values.purpose.trim().length}/200 characters</span>
      {errors.purpose && <span className="field-error">{errors.purpose}</span>}
    </>
  );
}

export default RequestFields;
