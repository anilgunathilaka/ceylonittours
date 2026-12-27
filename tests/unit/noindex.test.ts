import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";

/** Next.js matches `has` values as anchored regular expressions */
async function isBlocked(host: string) {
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
