import { NextResponse } from "next/server";
import { Resend } from "resend";
import { contactSchema } from "@/lib/validation/schemas";
import { auth } from "@/auth";
import { createBooking } from "@/lib/bookings";
import { escapeHtml } from "@/lib/email";
import { getPackageBySlug } from "@/lib/content";
import { createEnquiry } from "@/lib/enquiries";
import { publicErrorMessage } from "@/lib/errors";
import { rateLimit } from "@/lib/rate-limit";

const WINDOW_MS = 15 * 60 * 1000;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the form and try again" }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`contact:ip:${ip}`, 10, WINDOW_MS)) {
    return NextResponse.json({ error: "Too many messages. Please wait a few minutes and try again." }, { status: 429 });
  }

  const { name, email, message, packageSlug } = parsed.data;
  const phone = parsed.data.phone || undefined;
  const travelDate = parsed.data.travelDate || undefined;

  // Resolve the package server-side; never trust a client-supplied title
  const pkg = packageSlug ? await getPackageBySlug(packageSlug) : undefined;
  if (packageSlug && !pkg) {
    return NextResponse.json({ error: "That tour package could not be found" }, { status: 400 });
  }
  const packageTitle = pkg?.title;

  // Booking a package requires an account; general enquiries (no package) stay public
  const session = await auth();
  if (pkg && !session?.user?.id) {
    return NextResponse.json({ error: "Please log in to book this tour" }, { status: 401 });
  }

  // True once the request is stored where the team can see it, whatever happens to the email
  let saved = false;

  // Package bookings are saved as pending bookings on the customer's profile
  if (pkg && session?.user?.id) {
    try {
      await createBooking({
        userId: session.user.id,
        packageSlug: pkg.slug,
        packageTitle: pkg.title,
        customerName: name,
        // Notifications go to the account owner, not an arbitrary address typed into the form
        customerEmail: session.user.email ?? email,
        customerPhone: phone,
        message,
        travelDate,
      });
      saved = true;
    } catch (error) {
      console.error("[contact] Failed to save booking", error);
      return NextResponse.json(
        { error: publicErrorMessage("Could not save your booking request", error) },
        { status: 500 },
      );
    }
  } else {
    // General enquiries are saved for /admin/messages. If that fails, the email below can still deliver it
    try {
      await createEnquiry({ name, email, phone, travelDate, message });
      saved = true;
    } catch (error) {
      console.error("[contact] Failed to save enquiry", error);
    }
  }

  const undelivered = () => NextResponse.json({ error: "Could not send your message right now" }, { status: 502 });

  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.warn("[contact] RESEND_API_KEY not set — enquiry email skipped");
    return saved ? NextResponse.json({ ok: true, sent: false }) : undelivered();
  }

  const resend = new Resend(apiKey);

  try {
    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM ?? "Ceylon IT Tours Website <enquiries@ceylonittours.com>",
      to: "hello@ceylonittours.com",
      replyTo: email,
      subject: `New ${pkg ? "booking request" : "trip enquiry"} from ${name.replace(/[\r\n]/g, " ")}`,
      html: `
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(phone || "—")}</p>
        <p><strong>Package:</strong> ${escapeHtml(packageTitle || "—")}</p>
        <p><strong>Preferred travel date:</strong> ${escapeHtml(travelDate || "—")}</p>
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(message).replace(/\n/g, "<br />")}</p>
      `,
    });
    if (error) throw error;
    return NextResponse.json({ ok: true, sent: true });
  } catch (error) {
    console.error("[contact] Resend send failed", error);
    // A saved booking or message still reaches the team even if the notification email fails
    return saved ? NextResponse.json({ ok: true, sent: false }) : undelivered();
  }
}
