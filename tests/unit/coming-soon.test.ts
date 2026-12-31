import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { proxy } from "@/proxy";

const visit = (path: string) => proxy(new NextRequest(`https://ceylonittours.com${path}`));

afterEach(() => vi.unstubAllEnvs());

describe("coming soon mode", () => {
  it("shows the coming soon page at the home address", async () => {
    vi.stubEnv("COMING_SOON", "true");
    const res = await visit("/");
    expect(res.headers.get("x-middleware-rewrite")).toBe("https://ceylonittours.com/coming-soon");
  });

  it.each(["/tour-packages", "/tour-packages/some-tour?x=1", "/about", "/contact?package=a", "/register", "/administrator"])(
    "sends %s to the home address, temporarily",
    async (path) => {
      vi.stubEnv("COMING_SOON", "true");
      const res = await visit(path);
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toBe("https://ceylonittours.com/");
    },
  );

  it("keeps sign-in open and the admin area protected", async () => {
    vi.stubEnv("COMING_SOON", "true");
    vi.stubEnv("AUTH_SECRET", "test-secret");
    expect((await visit("/login")).headers.get("x-middleware-next")).toBe("1");
    expect((await visit("/admin/bookings")).headers.get("location")).toContain("/login?callbackUrl=");
  });

  it.each(["/privacy-policy", "/terms-and-conditions"])("keeps %s readable", async (path) => {
    vi.stubEnv("COMING_SOON", "true");
    expect((await visit(path)).headers.get("x-middleware-next")).toBe("1");
  });

  it.each(["", "false"])("leaves the website open when COMING_SOON is %j", async (value) => {
    vi.stubEnv("COMING_SOON", value);
    for (const path of ["/", "/tour-packages", "/about"]) {
      expect((await visit(path)).headers.get("x-middleware-next")).toBe("1");
    }
  });
});
