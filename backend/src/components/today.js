// Today's calendar date on the server, as a UTC date like the DATE columns
export function today() {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}
