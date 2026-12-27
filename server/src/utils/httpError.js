// An error that carries an HTTP status, so the error handler in app.js
// knows which status code and message to send.
export default function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}
