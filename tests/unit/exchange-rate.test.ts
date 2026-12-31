import { afterEach, describe, expect, it, vi } from "vitest";
import { getLkrRate, readLkrRate } from "@/lib/exchange-rate";
import { formatLkr } from "@/lib/utils";

afterEach(() => vi.unstubAllGlobals());

describe("LKR prices", () => {
  it("reads the rate", () => expect(readLkrRate({ rates: { LKR: 333.82 } })).toBe(333.82));

  it.each([null, {}, { rates: {} }, { rates: { LKR: "333" } }, { rates: { LKR: 0 } }, { rates: { LKR: 33382 } }])(
    "ignores a missing or wrong rate: %j",
    (body) => expect(readLkrRate(body)).toBeNull(),
  );

  it("has no rate when the service is down", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await getLkrRate()).toBeNull();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("busy", { status: 429 })));
    expect(await getLkrRate()).toBeNull();
  });

  it("asks the service once, then remembers the rate for an hour", async () => {
    const fetchMock = vi.fn(async () => Response.json({ rates: { LKR: 333.82 } }));
    vi.stubGlobal("fetch", fetchMock);
    vi.useFakeTimers();
    try {
      expect([await getLkrRate(), await getLkrRate()]).toEqual([333.82, 333.82]);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(60 * 60 * 1000 + 1);
      await getLkrRate();
      expect(fetchMock).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("rounds to the nearest ten rupees", () => {
    expect(formatLkr(50 * 333.82)).toBe("LKR\u00a016,690");
    expect(formatLkr(0)).toBe("LKR\u00a00");
  });
});
