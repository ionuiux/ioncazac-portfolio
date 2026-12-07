import nodemailer from "nodemailer";
import { profile } from "@/content/profile";

// The homepage's Mail form (iPhone and desktop) posts here, and the message
// is sent to Ion's inbox through his Gmail account (SMTP with an app password).
// The password lives only in Vercel's environment variables, never in this
// public repository:
//   CONTACT_SMTP_USER  the Gmail address that sends it
//   CONTACT_SMTP_PASS  a Google app password for that address
//   CONTACT_TO         where it lands (optional; hi@ioncazac.com by default)
// Without them the route answers 503, and the form offers to open the
// visitor's own email app instead.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// A few messages per visitor per 10 minutes. Kept in memory, so it only holds
// within one running server, which is enough to stop casual flooding.
const recent = new Map<string, number[]>();
const WINDOW = 10 * 60 * 1000;
const LIMIT = 3;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }

  const from = String(body.from ?? "").trim();
  const subject = String(body.subject ?? "").trim().slice(0, 200);
  const message = String(body.message ?? "").trim().slice(0, 5000);
  // A field people never see: bots fill it in, people don't.
  if (String(body.company ?? "")) return Response.json({ ok: true });
  if (!EMAIL.test(from) || !message) return Response.json({ error: "Please add your email and a message." }, { status: 422 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((time) => now - time < WINDOW);
  if (times.length >= LIMIT) return Response.json({ error: "Too many messages. Please try again later." }, { status: 429 });

  const user = process.env.CONTACT_SMTP_USER;
  const pass = process.env.CONTACT_SMTP_PASS;
  if (!user || !pass) return Response.json({ error: "This form can't send right now.", fallback: true }, { status: 503 });

  try {
    const mailer = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass } });
    await mailer.sendMail({
      from: `ioncazac.com <${user}>`,
      to: process.env.CONTACT_TO || profile.email,
      replyTo: from,
      subject: subject || "A message from ioncazac.com",
      text: `${message}\n\n- Sent from the contact form on ioncazac.com by ${from}`,
    });
  } catch {
    return Response.json({ error: "The message couldn't be sent.", fallback: true }, { status: 502 });
  }

  recent.set(ip, [...times, now]);
  return Response.json({ ok: true });
}
