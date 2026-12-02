/**
 * A dashboard tab can keep showing "signed in" after its session ended elsewhere (signed out in
 * another tab, a password change, turning on two-step sign-in). Its next API call then gets 401 and
 * pages logged "Invalid token". The axios client reports such a 401 once with this event, and the
 * dashboard shell reuses its existing "Sign in again" path (clear local sign-in → login page).
 *
 * Only the server's session check (isLoggedIn) answers 401 to the browser, so a 401 always means
 * the credentials sent are no longer valid. A 401 for a token that another tab has since REPLACED
 * (a newer sign-in) is ignored, so a fresh session is never cleared by an older request.
 */
export const SESSION_ENDED_EVENT = "onyx:session-ended";

export function sessionEndedBy(status: number | undefined, sentAuthorization: unknown, currentToken: string | null): boolean {
  if (status !== 401) return false;
  const sent = typeof sentAuthorization === "string" && sentAuthorization.startsWith("Bearer ") ? sentAuthorization.slice(7) : null;
  return sent === (currentToken || null);
}
