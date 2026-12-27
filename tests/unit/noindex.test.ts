import path from "path";
import { pathToFileURL } from "url";
import type { NextConfig } from "next";
import { describe, expect, it } from "vitest";

// Load by path, not a static import: `next build` type-checks this file too, and Hostinger's build
// failed there because `next.config` did not resolve to our own file.
const CONFIG_URL = pathToFileURL(path.resolve("next.config.ts")).href;

/** Next.js matches `has` values as anchored regular expressions */
async function isBlocked(host: string) {
  const { default: nextConfig } = (await import(CONFIG_URL)) as { default: NextConfig };
  const rules = await nextConfig.headers!();
  return rules
    .filter((rule) => rule.headers.some((h) => h.key === "X-Robots-Tag" && h.value.includes("noindex")))
    .map((rule) => new RegExp(`^${rule.has![0].value}$`).test(host));
}

describe("search engine blocking", () => {
  it("blocks the dev site", async () => {
    expect(await isBlocked("dev.ceylonittours.com")).toEqual([true, true]);
  });
  it.each(["ceylonittours.com", "www.ceylonittours.com", "devxceylonittours.com"])("leaves %s indexable", async (host) => {
    expect(await isBlocked(host)).toEqual([false, false]);
  });
});
