import "./StateMessage.scss";

const StateMessage = ({
  title,
  message,
  onRetry,
  retryLabel = "Reintentar",
  children,
}) => (
  <div
    className={`state-message ${onRetry ? "state-message--error" : ""}`.trim()}
    role={onRetry ? "alert" : "status"}
  >
    {title && <h2>{title}</h2>}
    {message && <p>{message}</p>}
    {onRetry && (
      <button type="button" className="state-message__retry" onClick={onRetry}>
        {retryLabel}
      </button>
    )}
    {children}
  </div>
);

export default StateMessage;
