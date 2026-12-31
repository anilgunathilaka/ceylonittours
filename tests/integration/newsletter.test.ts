import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/db";
import { resetRateLimits } from "@/lib/rate-limit";
import { getSubscribers } from "@/lib/subscribers";
import { fakeSession, makeUser, resetDatabase } from "../helpers";

const authMock = vi.hoisted(() => vi.fn());
const sendMock = vi.hoisted(() => vi.fn());
vi.mock("@/auth", () => ({ auth: authMock }));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: sendMock };
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const { POST } = await import("@/app/api/newsletter/route");
const { removeSubscriberAction } = await import("@/app/admin/subscribers/actions");

const post = (email: unknown) => POST(new Request("http://localhost/api/newsletter", { method: "POST", body: JSON.stringify({ email }) }));

beforeEach(async () => {
  await resetDatabase();
  vi.restoreAllMocks();
  authMock.mockReset();
  sendMock.mockReset();
  resetRateLimits();
  delete process.env.RESEND_API_KEY;
});

describe("POST /api/newsletter", () => {
  it("saves the address even when email is not set up", async () => {
    expect((await post("Guest@Example.test")).status).toBe(200);
    expect((await getSubscribers()).map((s) => s.email)).toEqual(["guest@example.test"]);
  });

  it("keeps one entry and sends one welcome email per address, with the same reply", async () => {
    process.env.RESEND_API_KEY = "test-key";
    sendMock.mockResolvedValue({ error: null });
    const first = await post("guest@example.test");
    const second = await post("GUEST@example.test");
    expect([first.status, await first.json()]).toEqual([second.status, await second.json()]);
    expect(await prisma.subscriber.count()).toBe(1);
    expect(sendMock).toHaveBeenCalledTimes(1);
  });

  it("still succeeds when the welcome email fails", async () => {
    process.env.RESEND_API_KEY = "test-key";
    sendMock.mockResolvedValue({ error: new Error("domain not verified") });
    expect((await post("guest@example.test")).status).toBe(200);
    expect(await prisma.subscriber.count()).toBe(1);
  });

  it("reports an error when the address could not be saved", async () => {
    vi.spyOn(prisma.subscriber, "createMany").mockRejectedValue(new Error("database down"));
    expect((await post("guest@example.test")).status).toBe(502);
  });

  it("rejects bad addresses and too many requests", async () => {
    expect((await post("nope")).status).toBe(400);
    for (let i = 0; i < 10; i++) expect((await post(`guest${i}@example.test`)).status).toBe(200);
    expect((await post("one-more@example.test")).status).toBe(429);
    expect(await prisma.subscriber.count()).toBe(10);
  });
});

describe("admin subscribers", () => {
  it("lets only admins remove an address", async () => {
    await post("guest@example.test");
    const [{ id }] = await getSubscribers();
    const form = new FormData();
    form.set("id", id);

    for (const session of [null, fakeSession(await makeUser("customer@example.test"))]) {
      authMock.mockResolvedValue(session);
      await removeSubscriberAction(form);
      expect(await prisma.subscriber.count()).toBe(1);
    }
    authMock.mockResolvedValue(fakeSession(await makeUser("admin@example.test")));
    await removeSubscriberAction(form);
    expect(await prisma.subscriber.count()).toBe(0);
  });
});
