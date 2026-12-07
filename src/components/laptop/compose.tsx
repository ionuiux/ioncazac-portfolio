"use client";

import { useState, type FormEvent } from "react";
import { profile } from "@/content/profile";

// A new email to Ion, ready to send: the visitor adds their own address, the
// subject and message are written for them and can be changed. Sending posts
// to /api/contact, which delivers it to Ion's inbox. If that can't send, the
// same email opens in the visitor's own email app instead.
// `variant`: "ios" (the iPhone's Mail, with Cancel and a round send button on
// top) or "mac" (the desktop's Contact window, with a Send button).

const SUBJECT = "Hey Ion, let’s meet";
const MESSAGE = "Hey Ion,\n\nYour website looks interesting to me, and I would like to work with you. Let’s hop on a call whenever you’re available.\n\nBest,\n";

type State = { status: "idle" | "sending" } | { status: "sent"; number?: string } | { status: "error"; message: string; fallback: boolean };

export function Compose({ variant, onCancel }: { variant: "ios" | "mac"; onCancel?: () => void }) {
  const [from, setFrom] = useState("");
  const [subject, setSubject] = useState(SUBJECT);
  const [message, setMessage] = useState(MESSAGE);
  const [company, setCompany] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });

  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

  const send = async (event: FormEvent) => {
    event.preventDefault();
    setState({ status: "sending" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, subject, message, company }),
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok) setState({ status: "sent", number: result.number });
      else setState({ status: "error", message: result.error ?? "The message couldn't be sent.", fallback: Boolean(result.fallback) });
    } catch {
      setState({ status: "error", message: "The message couldn't be sent.", fallback: true });
    }
  };

  if (state.status === "sent")
    return (
      <div className="flex size-full flex-col items-center justify-center gap-3 bg-white p-8 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-[#0a84ff] text-[26px] text-white">✓</span>
        <p className="text-[18px] font-semibold">Message sent</p>
        {state.number && <p className="text-[13px] text-neutral-400 tabular-nums">Submission #{state.number}</p>}
        <p className="max-w-[26ch] text-[14px] text-neutral-500">Thanks! Ion will get back to you at {from} soon.</p>
        {onCancel && (
          <button type="button" onClick={onCancel} className="mt-2 text-[15px] font-medium text-[#0a84ff]">
            Done
          </button>
        )}
      </div>
    );

  const sending = state.status === "sending";
  const sendButton =
    variant === "ios" ? (
      <button
        type="submit"
        disabled={sending}
        aria-label="Send"
        className="flex size-8 items-center justify-center rounded-full bg-[#0a84ff] text-white disabled:opacity-50"
      >
        <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
          <path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    ) : (
      <button type="submit" disabled={sending} className="rounded-md bg-[#0a84ff] px-3 py-1 text-[12.5px] font-medium text-white hover:bg-[#0071e3] disabled:opacity-50">
        {sending ? "Sending…" : "Send"}
      </button>
    );

  const row = "flex items-center gap-2 border-b border-black/10 py-2.5";
  return (
    <form onSubmit={send} className="flex size-full flex-col bg-white text-[15px] text-neutral-900">
      {variant === "ios" ? (
        <div className="flex items-center justify-between px-4 pt-3 pb-2">
          <button type="button" onClick={onCancel} className="text-[16px] text-[#0a84ff]">
            Cancel
          </button>
          <p className="text-[16px] font-semibold">New Message</p>
          {sendButton}
        </div>
      ) : (
        <div className="flex items-center justify-between border-b border-black/10 px-4 py-2">
          <p className="text-[13px] font-semibold">New Message</p>
          {sendButton}
        </div>
      )}
      <div className={variant === "ios" ? "px-4" : "px-4 text-[13px]"}>
        <p className={row}>
          <span className="text-neutral-400">To:</span>
          <span className="rounded-full bg-[#0a84ff]/10 px-2 py-0.5 text-[#0a84ff]">{profile.email}</span>
        </p>
        <label className={row}>
          <span className="shrink-0 text-neutral-400">From:</span>
          <input
            type="email"
            required
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            placeholder="you@company.com"
            autoComplete="email"
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-neutral-300"
          />
        </label>
        <label className={row}>
          <span className="shrink-0 text-neutral-400">Subject:</span>
          <input value={subject} onChange={(event) => setSubject(event.target.value)} className="min-w-0 flex-1 bg-transparent font-medium outline-none" />
        </label>
        {/* Hidden from people; bots fill it in. */}
        <input tabIndex={-1} aria-hidden autoComplete="off" value={company} onChange={(event) => setCompany(event.target.value)} className="hidden" name="company" />
      </div>
      <textarea
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        required
        aria-label="Message"
        className={`min-h-0 flex-1 resize-none bg-transparent px-4 py-3 leading-relaxed outline-none ${variant === "mac" ? "text-[13px]" : ""}`}
      />
      {state.status === "error" && (
        <p role="alert" className="mx-4 mb-3 rounded-lg bg-red-50 px-3 py-2 text-[13px] text-red-700">
          {state.message}{" "}
          {state.fallback && (
            <a href={mailto} className="font-medium underline">
              Open it in your email app instead.
            </a>
          )}
        </p>
      )}
    </form>
  );
}

// The ways to reach Ion, as in the site's footer: the line, availability,
// then email, links and CV.
export function ContactDetails() {
  const handle = (href: string) => href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const ways = [
    { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    ...profile.links.map((link) => ({ label: link.label, value: handle(link.href), href: link.href })),
    { label: "CV", value: "Download the PDF", href: profile.cv },
  ];
  return (
    <div className="p-6">
      <p className="text-[12px] font-semibold text-neutral-500">Contact</p>
      <p className="mt-3 text-[30px] leading-[1.05] font-semibold tracking-[-0.03em]">Let’s work together.</p>
      <p className="mt-3 text-[13.5px] leading-relaxed text-neutral-500">{profile.availability}</p>
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4">
        {ways.map((way) => (
          <li key={way.label} className="min-w-0">
            <a
              href={way.href}
              {...(way.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
              {...(way.label === "CV" ? { download: true } : {})}
              className="block"
            >
              <span className="block text-[13px] font-semibold">{way.label} ↗</span>
              <span className="mt-0.5 block truncate text-[12px] text-neutral-500">{way.value}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
