import Link from "next/link";
import { AuthFrame } from "@/components/auth-frame";
import { resendConfirmation } from "@/lib/actions";
import { isSupabaseConfigured } from "@/lib/config";

export default async function CheckEmailPage({ searchParams }: { searchParams: Promise<{ flow?: string; sent?: string }> }) {
  const params = await searchParams;
  const reset = params.flow === "reset";
  const demo = !isSupabaseConfigured();
  return (
    <AuthFrame
      title="Check your email"
      lede={
        reset
          ? "If that address has a register, a message is waiting with a link to choose a new password."
          : "A confirmation message is on its way. Open the link to enter the library. Then you can sign out, sign back in, and find the judgments you accepted."
      }
      alternate={{ href: "/login", label: "I already confirmed" }}
    >
      {params.sent === "again" ? (
        <p className="mb-4 text-sm" role="status">
          Sent again, if that address can receive mail.
        </p>
      ) : null}
      {demo ? (
        <p className="text-sm">
          <Link className="inline-flex min-h-11 items-center rounded-full bg-seal px-4 text-seal-ink" href="/inbox">
            Open the local inbox
          </Link>
        </p>
      ) : reset ? (
        <p className="text-sm text-ink-soft">The link in that message returns you here so you can choose a new password.</p>
      ) : (
        <form action={resendConfirmation}>
          <button type="submit" className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 text-sm">
            Send the email again
          </button>
        </form>
      )}
    </AuthFrame>
  );
}
