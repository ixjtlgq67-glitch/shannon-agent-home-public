/** Pure checks for the sign-up form. No network and no secrets. */

export type SignUpAccount = "created" | "confirmed" | "unconfirmed";

const RECENT_MS = 15_000;

/**
 * Supabase signUp for an email that already has a confirmed account returns
 * success and a user whose identities array is empty. No mail is sent.
 * An unconfirmed account comes back with identities and an older created_at.
 */
export function classifySignUp(
  user: {
    identities?: Array<unknown> | null;
    email_confirmed_at?: string | null;
    created_at?: string | null;
  } | null,
  now = Date.now(),
): SignUpAccount {
  if (!user) return "created";
  const identities = Array.isArray(user.identities) ? user.identities : null;
  if (identities && identities.length === 0) return "confirmed";
  if (user.email_confirmed_at) return "confirmed";
  const created = user.created_at ? Date.parse(user.created_at) : now;
  if (Number.isFinite(created) && now - created > RECENT_MS) return "unconfirmed";
  return "created";
}

export function passwordsMatch(password: string, confirm: string): boolean {
  return password.length > 0 && password === confirm;
}

export function normalizeSignupCode(value: string): string {
  return value.replace(/\D/g, "").slice(0, 6);
}

/** Anonymous guests and in-progress email changes use the change-email code. */
export function confirmationOtpType(user: {
  is_anonymous?: boolean | null;
  new_email?: string | null;
} | null | undefined): "email_change" | "signup" {
  return user?.is_anonymous || user?.new_email ? "email_change" : "signup";
}

export function friendlyOtpError(message: string): string {
  if (/already (been )?confirmed|already registered/i.test(message)) {
    return "This email is already confirmed. Sign in.";
  }
  if (/expired/i.test(message)) return "That code has expired. Resend the code and use the new one.";
  if (/invalid|otp|token|not match/i.test(message)) return "That code does not match. Check the email and try again.";
  return "That code could not be checked. Resend the code and try again.";
}
