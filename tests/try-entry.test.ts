import { describe, expect, it } from "vitest";
import { hasLocalSessionToKeep, isRouterPrefetch } from "@/lib/try-entry";

describe("isRouterPrefetch", () => {
  it("treats Next.js and purpose prefetch headers as prefetches", () => {
    expect(isRouterPrefetch(new Headers({ "next-router-prefetch": "1" }))).toBe(true);
    expect(isRouterPrefetch(new Headers({ purpose: "prefetch" }))).toBe(true);
    expect(isRouterPrefetch(new Headers({ "sec-purpose": "prefetch" }))).toBe(true);
    expect(isRouterPrefetch(new Headers({ "sec-purpose": "Prefetch; prerender" }))).toBe(true);
    expect(isRouterPrefetch(new Headers())).toBe(false);
    expect(isRouterPrefetch(new Headers({ purpose: "navigation" }))).toBe(false);
  });
});

describe("hasLocalSessionToKeep", () => {
  it("keeps a real local session and allows a missing or guest cookie to be replaced", () => {
    expect(hasLocalSessionToKeep("user-session-123", "open")).toBe(true);
    expect(hasLocalSessionToKeep("open", "open")).toBe(false);
    expect(hasLocalSessionToKeep(undefined, "open")).toBe(false);
    expect(hasLocalSessionToKeep("", "open")).toBe(false);
  });
});
