import Link from "next/link";
import { cookies } from "next/headers";
import { AuthFrame } from "@/components/auth-frame";
import { ConfirmCodeForm } from "@/components/confirm-code-form";
import { resendConfirmation } from "@/lib/actions";
import { signupEmailCookieName } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/config";

export default async function CheckEmailPage({ searchParams }: { searchParams: Promise<{ flow?: string; sent?: string }> }) {
  const params = await searchParams;
  const reset = params.flow === "reset";
  const demo = !isSupabaseConfigured();
  const email = (await cookies()).get(signupEmailCookieName())?.value ?? "";
  return (
    <AuthFrame
      title="Check your email"
      lede={
        reset
          ? "If that address has an account, a message is waiting with a link to choose a new password."
          : "Type the 6-digit code from the email. You can also open the link. A mail scanner can open the link before you do. It cannot use the code."
      }
      alternate={{ href: "/login", label: "I already confirmed" }}
    >
      <p className="mb-4 text-sm">
        Can&apos;t find it? Check your spam or junk folder. School email like Columbia often filters it there.
      </p>
      {params.sent === "again" ? (
        <p className="mb-4 text-sm" role="status">
          A new code is on its way. The previous code no longer works.
        </p>
      ) : null}
      {reset ? (
        <p className="text-sm text-ink-soft">The link in that message returns you here so you can choose a new password.</p>
      ) : (
        <div className="grid gap-4">
          <ConfirmCodeForm email={email} />
          <form action={resendConfirmation}>
            <button type="submit" className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 text-sm">
              Resend code
            </button>
          </form>
          {demo ? (
            <p className="text-sm">
              <Link className="underline" href="/inbox">
                Open the local inbox
              </Link>{" "}
              to read the code.
            </p>
          ) : null}
        </div>
      )}
    </AuthFrame>
  );
}
