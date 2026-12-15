// Success shape used by every endpoint. Errors are shaped in error.middleware.js.
export function sendSuccess(res, data = null, { status = 200, message } = {}) {
  return res.status(status).json({ success: true, ...(message && { message }), data });
}
