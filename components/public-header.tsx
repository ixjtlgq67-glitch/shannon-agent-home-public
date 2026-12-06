import Link from "next/link";

const linkClass = "inline-flex min-h-11 items-center rounded-full px-3 text-sm text-ink-soft hover:bg-paper-2 hover:text-ink";

export function PublicHeader() {
  return (
    <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-5">
      <Link href="/" className="font-serif text-2xl tracking-tight">
        Shannon
      </Link>
      <nav aria-label="Site" className="flex flex-wrap items-center gap-1 text-sm">
        <Link href="/help" className={linkClass}>
          Help
        </Link>
        <Link href="/ask" className={linkClass}>
          Ask a question
        </Link>
        <Link href="/login" className={linkClass}>
          Sign in
        </Link>
        <Link href="/signup" className="inline-flex min-h-11 items-center rounded-full bg-seal px-4 text-sm text-seal-ink">
          Create account
        </Link>
      </nav>
    </header>
  );
}
