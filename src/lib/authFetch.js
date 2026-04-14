export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized");
    this.status = 401;
  }
}

/** Throws UnauthorizedError if the response is 401 */
export function checkUnauthorized(res) {
  if (res.status === 401) throw new UnauthorizedError();
  return res;
}
