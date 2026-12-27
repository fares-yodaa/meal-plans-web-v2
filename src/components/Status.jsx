export function ErrorMessage({ children }) {
  return children ? <p className="error error-banner" role="alert">{children}</p> : null;
}

export function Loading({ children = 'Loading...' }) {
  return <p className="status-message" role="status">{children}</p>;
}
