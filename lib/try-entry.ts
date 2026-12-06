/** Detect a Next.js or browser prefetch so /try can avoid creating a session. */
export function isRouterPrefetch(headers: Headers): boolean {
  if (headers.get("next-router-prefetch")) return true;
  const purpose = headers.get("purpose") ?? "";
  const secPurpose = headers.get("sec-purpose") ?? "";
  return /prefetch/i.test(purpose) || /prefetch/i.test(secPurpose);
}

/** A signed-in local session must not be replaced by the guest fallback cookie. */
export function hasLocalSessionToKeep(sessionId: string | undefined, openSessionId: string): boolean {
  return Boolean(sessionId) && sessionId !== openSessionId;
}
