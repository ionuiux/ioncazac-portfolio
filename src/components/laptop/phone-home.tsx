"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { artworks } from "@/content/artworks";
import { awards, profile, testimonials } from "@/content/profile";
import { apps } from "./apps";
import { Compose } from "./compose";
import { AppIcon, LockGlyph, type DesktopStudy } from "./desktop";

type Open =
  | { app: "safari"; slug: string; title: string }
  | { app: "photos"; shot?: number }
  | { app: "notes" }
  | { app: "files" }
  | { app: "mail" };

// The phone version of the laptop's desktop: an iPhone home screen on the
// same wallpaper. Widgets for the recommendations and awards, an icon per
// case study (each opens Safari with the case study inside), Photos with
// every design shot, Files with the CV, Ion's tools (locked) and a dock with
// Mail, where visitors can write to Ion. Apps open full screen and close
// with Done or the home bar. `live` is false for the picture on the phone
// while it turns.
export function PhoneHome({ studies, live, main = false }: { studies: DesktopStudy[]; live: boolean; main?: boolean }) {
  const [open, setOpen] = useState<Open | null>(null);
  const [locked, setLocked] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tryLocked = (name: string) => {
    setLocked(name);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLocked(null), 3000);
  };

  // Contact in the top bar scrolls here and opens Mail.
  // (`main`: the home screen that becomes usable, not the picture on the phone.)
  useEffect(() => {
    if (!main) return;
    const onContact = () => setOpen({ app: "mail" });
    window.addEventListener("ion:contact", onContact);
    return () => window.removeEventListener("ion:contact", onContact);
  }, [main]);

  const home = () => setOpen(null);

  return (
    <div inert={!live} data-still={live ? undefined : ""} className="wallpaper relative flex size-full flex-col overflow-hidden text-white select-none">
      <StatusBar live={live} dark={false} />

      <div className="flex min-h-0 flex-1 flex-col px-5 pt-3">
        {/* Widgets */}
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setOpen({ app: "notes" })}
            className="flex aspect-square flex-col rounded-[22px] bg-white p-3.5 text-left text-neutral-900 shadow-[0_6px_18px_rgba(0,0,0,0.25)]"
          >
            <span className="flex items-center gap-1.5 text-[12px] font-semibold text-[#d9a400]">
              <NotesGlyph className="size-3.5" /> Notes
            </span>
            <span className="mt-1.5 text-[13px] font-semibold">Recommendations</span>
            <span className="mt-1 line-clamp-3 text-[11.5px] leading-snug text-neutral-500">“{testimonials[0].quote}”</span>
            <span className="mt-auto text-[11px] text-neutral-400">{testimonials.length} notes</span>
          </button>
          <div className="flex aspect-square flex-col rounded-[22px] bg-[#1c1c1e]/85 p-3.5 shadow-[0_6px_18px_rgba(0,0,0,0.25)] backdrop-blur-xl">
            <span className="text-[12px] font-semibold text-[#ffd60a]">★ Awards</span>
            <ul className="mt-2 space-y-1.5 text-[12px] leading-tight">
              {awards.map((award) => (
                <li key={award.name}>
                  <span className="font-semibold">{award.name}</span>
                  <span className="block text-white/60">{award.detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-1.5 grid grid-cols-2 text-center text-[11px] text-white/90 [text-shadow:0_1px_2px_rgba(0,0,0,0.4)]">
          <span>Notes</span>
          <span>Awards</span>
        </div>

        {/* Apps */}
        <ul className="mt-4 grid grid-cols-4 gap-x-2 gap-y-4">
          {studies.map((study) => (
            <PhoneApp key={study.slug} label={study.client.replace(" Innovations", "")} onOpen={() => setOpen({ app: "safari", slug: study.slug, title: study.client })}>
              <span className="flex size-[58px] items-center justify-center rounded-[14px] bg-white shadow-[0_2px_6px_rgba(0,0,0,0.25)]">
                <Image src={study.logo} alt="" width={120} height={60} className="h-auto max-h-7 w-auto max-w-[42px] object-contain" />
              </span>
            </PhoneApp>
          ))}
          <PhoneApp label="Files" onOpen={() => setOpen({ app: "files" })}>
            <FilesIcon />
          </PhoneApp>
          {apps.map((app) => (
            <PhoneApp key={app.name} label={app.name} onOpen={() => tryLocked(app.name)}>
              <AppIcon app={app} size="size-[58px] rounded-[14px]" />
            </PhoneApp>
          ))}
        </ul>

        {/* Dock */}
        <div className="mt-auto mb-7 grid grid-cols-4 gap-2 rounded-[30px] bg-white/20 p-3 backdrop-blur-xl">
          <PhoneApp label="Mail" bare onOpen={() => setOpen({ app: "mail" })}>
            <MailIcon />
          </PhoneApp>
          <PhoneApp label="Photos" bare onOpen={() => setOpen({ app: "photos" })}>
            <PhotosIcon />
          </PhoneApp>
          <PhoneApp label="Notes" bare onOpen={() => setOpen({ app: "notes" })}>
            <NotesIcon />
          </PhoneApp>
          <PhoneApp label="Safari" bare onOpen={() => setOpen({ app: "safari", slug: "", title: "All work" })}>
            <SafariIcon />
          </PhoneApp>
        </div>
      </div>

      {/* "Locked" banner */}
      <p
        role="status"
        aria-live="polite"
        className={`absolute inset-x-3 top-11 z-30 flex items-start gap-3 rounded-[20px] bg-white/90 p-3.5 text-neutral-900 shadow-[0_12px_32px_rgba(0,0,0,0.3)] backdrop-blur-xl transition duration-300 ${
          locked ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0"
        }`}
      >
        {locked && (
          <>
            <LockGlyph className="mt-0.5 size-5 shrink-0 text-neutral-500" />
            <span className="text-[13px] leading-snug">
              <span className="block font-semibold">{locked} is locked</span>
              Sorry, you can’t open it right now. Try a case study instead.
            </span>
          </>
        )}
      </p>

      {open && (
        <div data-lenis-prevent className="absolute inset-0 z-20 flex flex-col bg-white text-neutral-900">
          <StatusBar live={live} dark />
          <div className="min-h-0 flex-1">
            <OpenApp open={open} setOpen={setOpen} home={home} />
          </div>
          <button type="button" onClick={home} aria-label="Go to the home screen" className="flex h-6 shrink-0 items-center justify-center bg-white">
            <span className="h-[5px] w-32 rounded-full bg-neutral-900" />
          </button>
        </div>
      )}
    </div>
  );
}

function OpenApp({ open, setOpen, home }: { open: Open; setOpen: (open: Open | null) => void; home: () => void }) {
  if (open.app === "mail") return <Compose variant="ios" onCancel={home} />;

  if (open.app === "safari") {
    const path = open.slug ? `/work/${open.slug}` : "/portfolio";
    return (
      <div className="flex size-full flex-col">
        <div className="flex items-center gap-2 border-b border-black/10 px-3 pb-2">
          <button type="button" onClick={home} className="text-[16px] font-medium text-[#0a84ff]">
            Done
          </button>
          <p className="flex h-8 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-black/[0.06] px-3 text-[13px] text-neutral-600">
            <span className="truncate">ioncazac.com{path}</span>
          </p>
          <a href={path} target="_blank" rel="noreferrer" aria-label="Open in a new tab" className="px-1 text-[17px] text-[#0a84ff]">
            ↗
          </a>
        </div>
        <iframe src={path} title={`${open.title} case study`} className="min-h-0 w-full flex-1" />
      </div>
    );
  }

  if (open.app === "files")
    return (
      <div className="flex size-full flex-col">
        <AppHeader title="Ion-Cazac-CV.pdf" onDone={home}>
          <a href={profile.cv} download className="text-[16px] font-medium text-[#0a84ff]">
            Save
          </a>
        </AppHeader>
        <div className="relative min-h-0 flex-1 bg-neutral-200">
          <iframe src={`${profile.cv}#view=FitH`} title="Ion Cazac's CV" className="size-full" />
          <a href={profile.cv} target="_blank" rel="noreferrer" className="absolute right-3 bottom-3 rounded-full bg-black/75 px-3 py-1.5 text-[13px] text-white">
            Open full PDF ↗
          </a>
        </div>
      </div>
    );

  if (open.app === "notes")
    return (
      <div className="flex size-full flex-col bg-[#f2f2f7]">
        <AppHeader title="Recommendations" onDone={home} />
        <ul className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
          {testimonials.map((note) => (
            <li key={note.name} className="rounded-[14px] bg-white p-4">
              <div className="flex items-center gap-3">
                <Image src={note.photo} alt="" width={80} height={80} className="size-10 rounded-full object-cover" />
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold">{note.name}</p>
                  <p className="truncate text-[12px] text-neutral-500">
                    {note.role} {note.company}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-[15px] leading-snug">“{note.quote}”</p>
            </li>
          ))}
          <li className="pb-2 text-center">
            <a href={profile.recommendationsUrl} target="_blank" rel="noreferrer" className="text-[14px] font-medium text-[#0a84ff]">
              All recommendations on LinkedIn ↗
            </a>
          </li>
        </ul>
      </div>
    );

  // Photos: every design shot; one open fills the screen.
  if (open.shot !== undefined) {
    const shot = artworks[open.shot];
    return (
      <div className="flex size-full flex-col bg-black text-white">
        <div className="flex items-center justify-between px-4 pb-2">
          <button type="button" onClick={() => setOpen({ app: "photos" })} className="text-[16px] font-medium text-[#0a84ff]">
            ‹ All Photos
          </button>
        </div>
        <div className="relative min-h-0 flex-1">
          <Image src={shot.full.src} alt={shot.title} fill sizes="100vw" className="object-contain" />
        </div>
        <p className="px-4 py-3 text-center text-[13px] text-white/80">{shot.title}</p>
      </div>
    );
  }
  return (
    <div className="flex size-full flex-col">
      <AppHeader title="Photos" onDone={home} />
      <ul className="grid min-h-0 flex-1 auto-rows-min grid-cols-3 gap-0.5 overflow-y-auto overscroll-contain">
        {artworks.map((shot, i) => (
          <li key={shot.src}>
            <button type="button" onClick={() => setOpen({ app: "photos", shot: i })} aria-label={shot.title} className="block w-full">
              <Image src={shot.src} alt="" width={240} height={240} sizes="33vw" className="aspect-square w-full object-cover" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AppHeader({ title, onDone, children }: { title: string; onDone: () => void; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-black/10 px-4 pb-2">
      <button type="button" onClick={onDone} className="text-[16px] font-medium text-[#0a84ff]">
        Done
      </button>
      <p className="min-w-0 truncate text-[16px] font-semibold">{title}</p>
      {children ?? <span className="w-10" />}
    </div>
  );
}

function PhoneApp({ label, bare = false, onOpen, children }: { label: string; bare?: boolean; onOpen: () => void; children: ReactNode }) {
  const Item = bare ? "div" : "li";
  return (
    <Item className="flex justify-center">
      <button type="button" onClick={onOpen} className="flex w-[70px] flex-col items-center gap-1 outline-none active:scale-95 focus-visible:[&>span:first-child]:ring-2 focus-visible:[&>span:first-child]:ring-white">
        <span className="rounded-[14px]">{children}</span>
        {!bare && <span className="w-full truncate text-center text-[11px] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.45)]">{label}</span>}
        {bare && <span className="sr-only">{label}</span>}
      </button>
    </Item>
  );
}

// The bar along the top: the time on the left, signal, Wi-Fi and battery on the right.
function StatusBar({ live, dark }: { live: boolean; dark: boolean }) {
  const [time, setTime] = useState("9:41");
  useEffect(() => {
    if (!live) return;
    const tick = () => setTime(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 20_000);
    return () => clearInterval(id);
  }, [live]);
  return (
    <div className={`flex h-11 shrink-0 items-center justify-between px-7 text-[15px] font-semibold ${dark ? "text-neutral-900" : "text-white"}`}>
      <span className="tabular-nums">{time}</span>
      <span className="flex items-center gap-1.5" aria-hidden>
        <svg viewBox="0 0 18 12" className="h-3 w-[18px]">
          <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" />
          <rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" />
          <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 16 12" className="h-3 w-4">
          <path d="M8 11.5l2.2-2.6a3.3 3.3 0 00-4.4 0zM3.6 6.6l1.4 1.6a4.6 4.6 0 016 0l1.4-1.6a6.8 6.8 0 00-8.8 0zM1 3.6l1.4 1.6a8.6 8.6 0 0111.2 0L15 3.6A10.8 10.8 0 001 3.6z" fill="currentColor" />
        </svg>
        <span className="flex h-3 w-6 items-center rounded-[4px] border border-current/50 p-[1.5px]">
          <span className="h-full w-[80%] rounded-[2px] bg-current" />
        </span>
      </span>
    </div>
  );
}

// App icons drawn for this page (not Apple's own artwork).
function MailIcon() {
  return (
    <span className="flex size-[58px] items-center justify-center rounded-[14px] bg-[linear-gradient(180deg,#5ac8fa,#0a84ff)] shadow-[0_2px_6px_rgba(0,0,0,0.25)]">
      <svg viewBox="0 0 32 24" className="w-8" aria-hidden>
        <rect x="1" y="1" width="30" height="22" rx="3" fill="#fff" />
        <path d="M2 3l14 11L30 3" fill="none" stroke="#0a84ff" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function PhotosIcon() {
  const colours = ["#ff9f0a", "#ffd60a", "#30d158", "#64d2ff", "#0a84ff", "#bf5af2", "#ff375f", "#ff453a"];
  return (
    <span className="flex size-[58px] items-center justify-center rounded-[14px] bg-white shadow-[0_2px_6px_rgba(0,0,0,0.25)]">
      <svg viewBox="-20 -20 40 40" className="w-10" aria-hidden>
        {colours.map((colour, i) => (
          <ellipse key={colour} cx="0" cy="-9" rx="5.5" ry="9" fill={colour} opacity="0.85" transform={`rotate(${i * 45})`} style={{ mixBlendMode: "multiply" }} />
        ))}
      </svg>
    </span>
  );
}

function NotesIcon() {
  return (
    <span className="flex size-[58px] flex-col overflow-hidden rounded-[14px] bg-white shadow-[0_2px_6px_rgba(0,0,0,0.25)]">
      <span className="h-[18px] bg-[#ffd60a]" />
      <span className="flex flex-1 flex-col justify-center gap-[6px] px-2.5">
        <span className="h-px bg-neutral-300" />
        <span className="h-px bg-neutral-300" />
        <span className="h-px bg-neutral-300" />
      </span>
    </span>
  );
}

function NotesGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" className={className} aria-hidden>
      <rect x="1" y="1" width="12" height="12" rx="2.5" fill="currentColor" />
      <path d="M4 6h6M4 9h4" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function SafariIcon() {
  return (
    <span className="flex size-[58px] items-center justify-center rounded-[14px] bg-white shadow-[0_2px_6px_rgba(0,0,0,0.25)]">
      <svg viewBox="-20 -20 40 40" className="w-11" aria-hidden>
        <circle r="18" fill="#0a84ff" />
        <circle r="15.5" fill="none" stroke="#fff" strokeOpacity=".5" strokeDasharray="1 3" />
        <path d="M-3 3L10-10L3-3z" fill="#ff3b30" />
        <path d="M-3 3L-10 10L3-3z" fill="#fff" />
      </svg>
    </span>
  );
}

function FilesIcon() {
  return (
    <span className="flex size-[58px] items-center justify-center rounded-[14px] bg-white shadow-[0_2px_6px_rgba(0,0,0,0.25)]">
      <svg viewBox="0 0 40 32" className="w-9" aria-hidden>
        <path d="M2 6a3 3 0 013-3h10l4 4h16a3 3 0 013 3v17a3 3 0 01-3 3H5a3 3 0 01-3-3z" fill="#0a84ff" />
        <path d="M2 12a3 3 0 013-3h30a3 3 0 013 3v15a3 3 0 01-3 3H5a3 3 0 01-3-3z" fill="#5ac8fa" />
      </svg>
    </span>
  );
}
