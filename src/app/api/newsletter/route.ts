import { NextResponse } from "next/server";
import { Resend } from "resend";
import { rateLimit } from "@/lib/rate-limit";
import { addSubscriber } from "@/lib/subscribers";
import { newsletterSchema } from "@/lib/validation/schemas";

const WINDOW_MS = 15 * 60 * 1000;

/** Best-effort: the address is already saved, so a failed welcome email is only logged */
async function sendWelcomeEmail(email: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.EMAIL_FROM ?? "Ceylon IT Tours <newsletter@ceylonittours.com>",
      to: email,
      replyTo: "hello@ceylonittours.com",
      subject: "Welcome to Ceylon IT Tours",
      html: "<p>Thanks for subscribing — trip ideas and seasonal offers are on their way.</p><p>Changed your mind? Reply to this email and we will take you off the list.</p>",
    });
    if (error) throw error;
  } catch (error) {
    console.error("[newsletter] Welcome email failed", error);
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = newsletterSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`newsletter:ip:${ip}`, 10, WINDOW_MS)) {
    return NextResponse.json({ error: "Too many requests. Please wait a few minutes and try again." }, { status: 429 });
  }

  try {
    // Only new addresses get the email, so the form can't be used to flood someone's inbox
    if (await addSubscriber(parsed.data.email)) await sendWelcomeEmail(parsed.data.email);
  } catch (error) {
    console.error("[newsletter] Failed to save subscriber", error);
    return NextResponse.json({ error: "Could not subscribe right now" }, { status: 502 });
  }
  // Same reply for new and existing addresses, so the form can't reveal who is on the list
  return NextResponse.json({ ok: true });
}
