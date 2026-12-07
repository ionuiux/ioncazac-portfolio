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

  // Each message gets its own number, like IC-261208-K3F9 (date, then four
  // random letters and digits), shown in the subject and at the top of the email.
  const number = submissionNumber(new Date(now));
  const title = subject || "A message from ioncazac.com";

  try {
    const mailer = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass } });
    await mailer.sendMail({
      from: `ioncazac.com <${user}>`,
      to: process.env.CONTACT_TO || profile.email,
      replyTo: from,
      subject: `#${number} · ${title}`,
      text: [`Submission: #${number}`, `From: ${from}`, `Subject: ${title}`, "", message, "", "Sent from the contact form on ioncazac.com. Reply to this email to answer them."].join("\n"),
      html: `<div style="font:15px/1.5 -apple-system,Segoe UI,Arial,sans-serif;color:#111">
  <p style="margin:0 0 16px;color:#666">New message from the contact form on ioncazac.com</p>
  <table style="border-collapse:collapse;margin-bottom:20px">
    <tr><td style="padding:4px 16px 4px 0;color:#666">Submission</td><td style="padding:4px 0"><b>#${number}</b></td></tr>
    <tr><td style="padding:4px 16px 4px 0;color:#666">From</td><td style="padding:4px 0"><a href="mailto:${escape(from)}">${escape(from)}</a></td></tr>
    <tr><td style="padding:4px 16px 4px 0;color:#666">Subject</td><td style="padding:4px 0">${escape(title)}</td></tr>
  </table>
  <div style="white-space:pre-wrap;border-top:1px solid #eee;padding-top:16px">${escape(message)}</div>
  <p style="margin-top:24px;color:#999;font-size:13px">Reply to this email to answer them.</p>
</div>`,
    });
  } catch {
    return Response.json({ error: "The message couldn't be sent.", fallback: true }, { status: 502 });
  }

  recent.set(ip, [...times, now]);
  return Response.json({ ok: true, number });
}

function submissionNumber(date: Date) {
  const day = date.toISOString().slice(2, 10).replace(/-/g, "");
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const random = Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => letters[n % letters.length]).join("");
  return `IC-${day}-${random}`;
}

function escape(text: string) {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
