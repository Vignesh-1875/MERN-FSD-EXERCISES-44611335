function Message({ message, errors = [], tone = "error" }) {
  if (!message && errors.length === 0) return null;

  return (
    <div className={`message message-${tone}`} role={tone === "error" ? "alert" : "status"}>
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

export default Message;
