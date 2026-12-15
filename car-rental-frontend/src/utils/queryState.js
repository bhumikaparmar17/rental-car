// For a screen that shows one record: undefined until it is loaded, null when the server
// says there is no such record. A failed reload keeps what is already on screen.
export function recordOf({ currentData, error }) {
  if (error?.status === 404 || error?.status === 400) return null;
  return currentData;
}
