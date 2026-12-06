import type { ReactNode } from "react";
import Link from "next/link";
import { FeedbackWidget } from "@/components/feedback-widget";
import { signOut } from "@/lib/actions";
import type { SessionUser } from "@/lib/auth";
import type { FeedbackNote } from "@/lib/feedback";

const LINKS = [
  { href: "/app", label: "Save a page" },
  { href: "/app/register", label: "My saved conclusions" },
  { href: "/app/chat", label: "Ask a question" },
  { href: "/app/uses", label: "What reviewers look for" },
  { href: "/help", label: "Help" },
  { href: "/app/settings", label: "Extension token" },
];

export function Shell({
  user,
  modeLabel,
  notice,
  feedback,
  showSignOut = true,
  children,
}: {
  user: SessionUser;
  modeLabel: string;
  notice?: string | null;
  feedback: FeedbackNote[];
  showSignOut?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-card/80">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link href="/app" className="font-serif text-2xl tracking-tight">
            Shannon
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-ink-soft">{user.displayName}</span>
            {showSignOut ? (
              <form action={signOut}>
                <button className="inline-flex min-h-11 items-center rounded-full border border-line px-4 hover:bg-paper-2" type="submit">
                  Sign out
                </button>
              </form>
            ) : null}
          </div>
        </div>
        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 pb-3 text-sm">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center rounded-full px-3 text-ink-soft hover:bg-paper-2 hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>
      </header>
      <p className="border-b border-line bg-paper-2 px-4 py-2 text-center text-xs text-ink-soft">{modeLabel}</p>
      {notice ? (
        <p className="border-b border-line px-4 py-3 text-center text-sm" role="status">
          {notice}{" "}
          <Link className="underline" href="/signup">
            Create account
          </Link>
        </p>
      ) : null}
      <main id="main" className="mx-auto max-w-5xl px-4 py-8 pb-24">
        {children}
      </main>
      <FeedbackWidget notes={feedback} />
    </div>
  );
}
