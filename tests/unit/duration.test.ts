import { describe, expect, it } from "vitest";
import { formatDuration } from "@/lib/utils";

describe("formatDuration", () => {
  it.each([
    [{ durationLabel: "8 Hours", durationDays: 1 }, "8 Hours"],
    [{ durationDays: 7, durationNights: 6 }, "7 days / 6 nights"],
    [{ durationDays: 1, durationNights: 0 }, "1 day"],
    [{ durationDays: 2, durationNights: 1 }, "2 days / 1 night"],
  ])("%j is shown as %s", (pkg, text) => expect(formatDuration(pkg)).toBe(text));

  it("is empty when the tour has no duration", () => {
    expect(formatDuration({})).toBeUndefined();
    expect(formatDuration({ durationLabel: "" })).toBeUndefined();
  });
});
