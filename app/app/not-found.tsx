import Link from "next/link";

export default function NotFound() {
  return (
    <div>
      <h1 className="font-serif text-3xl">That page was not found</h1>
      <p className="mt-3 text-sm text-ink-soft">It may belong to another account, or it may never have been saved.</p>
      <Link className="mt-4 inline-block underline" href="/app">
        Back to Save a page
      </Link>
    </div>
  );
}
