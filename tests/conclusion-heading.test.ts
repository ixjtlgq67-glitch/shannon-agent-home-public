import { describe, expect, it } from "vitest";
import { conclusionPresentation, highlightMissSummary } from "@/lib/shannon/conclusion-heading";

describe("conclusion headings", () => {
  it("does not use a kind label as the title", () => {
    const shown = conclusionPresentation("counterjudgment", "The sentence does not prove that more sleep improves the job.");
    expect(shown.tag).toBe("Counterpoint");
    expect(shown.title.toLowerCase()).not.toContain("counterjudgment");
    expect(shown.title).toMatch(/sleep/);
  });

  it("keeps a real conclusion sentence and drops a leading label", () => {
    const shown = conclusionPresentation(
      "Counter: The study did not check job performance.",
      "Ignored.",
    );
    expect(shown.tag).toBe("Counterpoint");
    expect(shown.title).toBe("The study did not check job performance.");
  });

  it("names the passage when no suggestion survives", () => {
    expect(highlightMissSummary("p3")).toBe("No suggestion passed the quote check for Passage 3. Try again.");
  });
});
