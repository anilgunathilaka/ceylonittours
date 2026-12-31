import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/db";
import { resetRateLimits } from "@/lib/rate-limit";
import { fakeSession, makeUser, resetDatabase } from "../helpers";

const authMock = vi.hoisted(() => vi.fn());
vi.mock("@/auth", () => ({ auth: authMock }));
const sendMock = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: sendMock };
  },
}));
vi.mock("next/cache", async (original) => ({ ...(await original<typeof import("next/cache")>()), revalidatePath: vi.fn() }));

const { POST } = await import("@/app/api/contact/route");

const { setEnquiryStatusAction } = await import("@/app/admin/messages/actions");
const { countEnquiries, getEnquiries } = await import("@/lib/enquiries");

const SLUG = "ella-drop-tour-via-nuwara-eliya";

beforeEach(async () => {
  await resetDatabase();
  authMock.mockReset();
  sendMock.mockReset();
  vi.restoreAllMocks();
  resetRateLimits();
  delete process.env.RESEND_API_KEY;
});

const post = (body: unknown) =>
  POST(new Request("http://localhost/api/contact", { method: "POST", body: JSON.stringify(body) }));

const enquiry = {
  name: "Kasun",
  email: "typed-in@example.test",
  message: "Two adults, <script>alert(1)</script>",
  travelDate: "2026-12-20",
};

describe("POST /api/contact", () => {
  it("creates a pending booking for a signed-in user using the server-side package title and account email", async () => {
    const user = await makeUser("owner@example.test");
    authMock.mockResolvedValue(fakeSession(user));

    const res = await post({ ...enquiry, packageSlug: SLUG, packageTitle: "Forged title" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, sent: false });

    const [booking] = await prisma.booking.findMany({ where: { userId: user.id } });
    expect(booking.packageTitle).not.toBe("Forged title");
    expect(booking.customerEmail).toBe("owner@example.test");
    expect(booking.status).toBe("PENDING");
    expect(await prisma.enquiry.count()).toBe(0);
  });

  it("rejects unknown package references", async () => {
    const user = await makeUser("owner@example.test");
    authMock.mockResolvedValue(fakeSession(user));
    const res = await post({ ...enquiry, packageSlug: "does-not-exist" });
    expect(res.status).toBe(400);
    expect(await prisma.booking.count()).toBe(0);
  });

  it("requires login to book a package", async () => {
    authMock.mockResolvedValue(null);
    const res = await post({ ...enquiry, packageSlug: SLUG });
    expect(res.status).toBe(401);
    expect(await prisma.booking.count()).toBe(0);
  });

  it("saves general enquiries (no package, no login) even when email is not set up", async () => {
    authMock.mockResolvedValue(null);
    const res = await post({ ...enquiry, phone: "+44 20 7946 0000" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, sent: false });
    expect(await prisma.booking.count()).toBe(0);

    const [saved] = await prisma.enquiry.findMany();
    expect(saved).toMatchObject({ name: enquiry.name, email: enquiry.email, phone: "+44 20 7946 0000", message: enquiry.message, handledAt: null });
    expect(saved.travelDate?.toISOString().slice(0, 10)).toBe(enquiry.travelDate);
  });

  it("still succeeds when the email fails, because the message is saved", async () => {
    authMock.mockResolvedValue(null);
    process.env.RESEND_API_KEY = "test-key";
    sendMock.mockResolvedValue({ error: new Error("domain not verified") });
    const res = await post(enquiry);
    expect(await res.json()).toEqual({ ok: true, sent: false });
    expect(await prisma.enquiry.count()).toBe(1);
  });

  it("reports an error only when the message was neither saved nor emailed", async () => {
    authMock.mockResolvedValue(null);
    const create = vi.spyOn(prisma.enquiry, "create").mockRejectedValue(new Error("database down"));
    expect((await post(enquiry)).status).toBe(502);

    process.env.RESEND_API_KEY = "test-key";
    sendMock.mockResolvedValue({ error: null });
    const res = await post(enquiry);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, sent: true });
    expect(create).toHaveBeenCalledTimes(2);
  });

  it("limits how many messages one visitor can send", async () => {
    authMock.mockResolvedValue(null);
    for (let i = 0; i < 10; i++) expect((await post(enquiry)).status).toBe(200);
    expect((await post(enquiry)).status).toBe(429);
    expect(await prisma.enquiry.count()).toBe(10);
  });

  it("validates input", async () => {
    authMock.mockResolvedValue(null);
    expect((await post({ ...enquiry, email: "nope" })).status).toBe(400);
    expect((await post({ ...enquiry, travelDate: "tomorrow" })).status).toBe(400);
  });
});

describe("admin messages", () => {
  const form = (id: string, status: string) => {
    const data = new FormData();
    data.set("id", id);
    data.set("status", status);
    return data;
  };

  it("lets only admins mark a message as done or new", async () => {
    authMock.mockResolvedValue(null);
    await post(enquiry);
    const [{ id }] = await getEnquiries("new");

    const customer = await makeUser("customer@example.test");
    for (const session of [null, fakeSession(customer)]) {
      authMock.mockResolvedValue(session);
      await setEnquiryStatusAction(form(id, "done"));
      expect(await countEnquiries("new")).toBe(1);
    }

    authMock.mockResolvedValue(fakeSession(await makeUser("admin@example.test")));
    await setEnquiryStatusAction(form(id, "nonsense"));
    expect(await countEnquiries("new")).toBe(1);
    await setEnquiryStatusAction(form(id, "done"));
    expect([await countEnquiries("new"), await countEnquiries("done")]).toEqual([0, 1]);
    await setEnquiryStatusAction(form(id, "new"));
    expect([await countEnquiries("new"), await countEnquiries("done")]).toEqual([1, 0]);
  });
});
