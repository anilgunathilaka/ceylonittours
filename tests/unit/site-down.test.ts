import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { proxy } from "@/proxy";

const visit = (path: string) => proxy(new NextRequest(`https://dev.ceylonittours.com${path}`));

afterEach(() => vi.unstubAllEnvs());

describe("site down switch", () => {
  it.each(["/", "/tour-packages", "/login", "/admin/bookings", "/privacy-policy"])("takes %s down", async (path) => {
    vi.stubEnv("SITE_DOWN", "true");
    // Wins over coming soon mode
    vi.stubEnv("COMING_SOON", "true");
    const res = await visit(path);
    expect(res.status).toBe(503);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.text()).toContain("Site temporarily down");
  });

  it.each(["", "false"])("leaves the website open when SITE_DOWN is %j", async (value) => {
    vi.stubEnv("SITE_DOWN", value);
    expect((await visit("/tour-packages")).headers.get("x-middleware-next")).toBe("1");
  });
});
