function ConfirmInline({
  question,
  onConfirm,
  onCancel,
  disabled = false,
  confirmLabel = "Confirm",
}) {
  return (
    <div className="confirm-inline" role="group" aria-label="Confirm action">
      <span>{question}</span>
      <div className="confirm-actions">
        <button
          className="button button-danger"
          disabled={disabled}
          onClick={onConfirm}
          type="button"
        >
          {disabled ? "Working…" : confirmLabel}
        </button>
        <button
          className="button button-secondary"
          disabled={disabled}
          onClick={onCancel}
          type="button"
        >
          No, go back
        </button>
      </div>
    </div>
  );
}

export default ConfirmInline;
