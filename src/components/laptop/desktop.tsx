"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { artworks } from "@/content/artworks";
import { apps, type App } from "./apps";
import { Compose, ContactDetails } from "./compose";
import { MailIcon } from "./icons";
import { awards, profile, testimonials } from "@/content/profile";

export type DesktopStudy = { slug: string; client: string; title: string; logo: string };

type Win =
  | { id: "cases" }
  | { id: "shots" }
  | { id: "cv" }
  | { id: "notes" }
  | { id: "contact" }
  | { id: "mail" }
  | { id: `safari-${string}`; slug: string }
  | { id: `shot-${number}`; shot: number };

// Where each kind of window opens on a laptop-sized desktop (left, top, width,
// height, as % of the desktop). On phone-sized desktops every window fills it.
const PLACES: Record<string, [number, number, number, number]> = {
  cases: [3, 9, 50, 60],
  shots: [53.5, 12, 23.5, 60],
  cv: [24, 6, 48, 90],
  notes: [10, 8, 74, 78],
  contact: [16, 7, 62, 84],
  mail: [27, 9, 44, 76],
  safari: [5, 5.5, 84, 90],
  shot: [14, 9, 64, 80],
};
const placeOf = (id: string) => PLACES[id.split("-")[0]];

const CV = "/Ion-Cazac-CV.pdf";
// Design shots that lie on the desktop as a pile of screenshots.
const SCREENSHOTS = [2, 5, 0];

// Ion's portfolio as a computer desktop: an original wallpaper, a menu bar, and
// windows that open, close, come to the front and (on laptops) move by their
// title bar. Two Finder windows are open at first: the case studies, each
// opening in a Safari window with the real case study inside, and the design
// shots, each opening in Preview. Closing them shows the desktop's own icons:
// both folders and the CV, which opens as a PDF with a download button.
// `live` is false for the picture on the laptop's screen while the lid opens:
// the same desktop, but it can't be clicked or reached with the keyboard.
// Layout follows the desktop's own width (container queries), so the small
// copy on the laptop screen always looks like a laptop.
export function Desktop({ studies, live, main = false }: { studies: DesktopStudy[]; live: boolean; main?: boolean }) {
  // Windows stay in the order they were opened (moving an iframe in the page
  // would reload it); `stack` says which is in front, last on top.
  const [windows, setWindows] = useState<Win[]>([{ id: "cases" }, { id: "shots" }]);
  const [stack, setStack] = useState<string[]>(["shots", "cases"]);
  const [moved, setMoved] = useState<Record<string, [number, number]>>({});
  // Windows that fill the desktop (case studies open this way); the green
  // button switches between that and the window's usual size.
  const [full, setFull] = useState<Record<string, boolean>>({});

  const open = (win: Win) => {
    setWindows((list) => (list.some((w) => w.id === win.id) ? list : [...list, win]));
    setStack((ids) => [...ids.filter((id) => id !== win.id), win.id]);
  };
  const close = (id: string) => {
    setWindows((list) => list.filter((w) => w.id !== id));
    setStack((ids) => ids.filter((other) => other !== id));
  };
  const front = stack[stack.length - 1];

  // "Contact" in the top bar (laptop view) scrolls here and then asks for the
  // Contact window (see view-mode.tsx).
  // `main`: the desktop that becomes usable (not the picture on the lid). It
  // listens even before it's usable, so the window is ready when it is.
  useEffect(() => {
    if (!main) return;
    const onContact = () => {
      setWindows((list) => (list.some((w) => w.id === "contact") ? list : [...list, { id: "contact" }]));
      setStack((ids) => [...ids.filter((id) => id !== "contact"), "contact"]);
    };
    window.addEventListener("ion:contact", onContact);
    return () => window.removeEventListener("ion:contact", onContact);
  }, [main]);

  // A short message when someone tries a locked app.
  const [locked, setLocked] = useState<string | null>(null);
  const lockTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tryLocked = (name: string) => {
    setLocked(name);
    clearTimeout(lockTimer.current);
    lockTimer.current = setTimeout(() => setLocked(null), 3500);
  };

  // Escape closes the window in front, while focus is on the desktop.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = root.current;
    if (!node || !live || !front) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setWindows((list) => list.filter((w) => w.id !== front));
      setStack((ids) => ids.filter((id) => id !== front));
    };
    node.addEventListener("keydown", onKey);
    return () => node.removeEventListener("keydown", onKey);
  }, [front, live]);

  const openStudy = (slug: string) => {
    if (!windows.some((w) => w.id === `safari-${slug}`)) setFull((all) => ({ ...all, [`safari-${slug}`]: true }));
    open({ id: `safari-${slug}`, slug });
  };

  return (
    <div
      ref={root}
      inert={!live}
      data-still={live ? undefined : ""}
      className="wallpaper @container relative size-full overflow-hidden text-left text-[13px] text-neutral-900 select-none"
    >
      <MenuBar live={live} onAvailable={() => open({ id: "mail" })} />

      {/* Ion's apps, locked, in two columns beside the folders (laptops only). */}
      <ul className="absolute top-12 right-[7.5rem] hidden grid-cols-2 gap-x-1 gap-y-3 @3xl:grid">
        {apps.map((app) => (
          <DesktopIcon key={app.name} label={app.name} onOpen={() => tryLocked(app.name)} icon={<AppIcon app={app} />} />
        ))}
      </ul>
      <p
        role="status"
        aria-live="polite"
        className={`absolute top-10 right-3 z-30 flex w-[min(320px,calc(100%-24px))] items-start gap-3 rounded-2xl bg-white/90 p-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.3)] backdrop-blur-xl transition duration-300 @3xl:top-11 ${
          locked ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        {locked && (
          <>
            <LockGlyph className="mt-0.5 size-5 shrink-0 text-neutral-500" />
            <span className="text-[12.5px] leading-snug">
              <span className="block font-semibold">{locked} is locked</span>
              Sorry, you can’t open it right now. Have a look at the case studies instead.
            </span>
          </>
        )}
      </p>

      {/* The desktop's own icons, down the right edge. */}
      <ul className="absolute top-10 right-2 flex flex-col items-center gap-3 @3xl:top-12 @3xl:right-4 @3xl:gap-5">
        <DesktopIcon label="Case studies" onOpen={() => open({ id: "cases" })} icon={<FolderIcon />} />
        <DesktopIcon label="Design shots" onOpen={() => open({ id: "shots" })} icon={<FolderIcon />} />
        <DesktopIcon label="Ion-Cazac-CV.pdf" onOpen={() => open({ id: "cv" })} icon={<PdfIcon />} />
        <DesktopIcon label="Mail" onOpen={() => open({ id: "mail" })} icon={<MailIcon size="size-12 rounded-[13px] @3xl:size-[52px]" />} />
      </ul>

      {/* Sticky notes on the desktop, under the windows (phones: just two). */}
      <div className="absolute bottom-3 left-3 flex items-end gap-3 @3xl:top-[73%] @3xl:bottom-auto @3xl:left-[3%] @3xl:gap-5">
        <StickyNote tilt={-2} colour="bg-[#bfdbfe]" wide>
          <p className="font-semibold">Hello!</p>
          <p className="mt-1">Open a folder and look around. Every case study opens right here.</p>
          <p className="mt-2 text-right">Ion</p>
        </StickyNote>
        <StickyNote tilt={2} colour="bg-[#fde68a]" wide>
          <p className="font-semibold">Awards</p>
          <ul className="mt-1 space-y-0.5">
            {awards.map((award) => (
              <li key={award.name}>
                {award.name} <span className="text-neutral-600">· {award.detail}</span>
              </li>
            ))}
          </ul>
        </StickyNote>
        <StickyNote tilt={-1.5} colour="bg-[#fbcfe8]" onOpen={() => open({ id: "notes" })}>
          <p className="font-semibold">Recommendations</p>
          <p className="mt-1">{testimonials.length} people on working with me.</p>
          <p className="mt-2 font-medium underline decoration-black/30 underline-offset-2">Open in Notes →</p>
        </StickyNote>
      </div>

      {/* A pile of screenshots, as on a real desktop (laptops only). */}
      <div className="absolute top-[75%] left-[55%] hidden flex-col items-center @3xl:flex">
        <div className="relative h-[92px] w-[150px]">
          {SCREENSHOTS.map((shot, i) => (
            <button
              key={shot}
              type="button"
              onClick={() => open({ id: `shot-${shot}`, shot })}
              aria-label={`Open ${artworks[shot].title}`}
              style={{ rotate: `${[-8, 5, -2][i]}deg`, left: `${i * 22}px`, top: `${[10, 0, 14][i]}px` }}
              className="absolute w-[104px] border-[3px] border-white bg-white shadow-[0_4px_12px_rgba(0,0,0,0.35)] transition outline-none hover:z-10 hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Image src={artworks[shot].src} alt="" width={240} height={180} sizes="110px" className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
        <span className="mt-2 rounded px-1 text-[11.5px] font-medium text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.5)]">
          Screenshots · {SCREENSHOTS.length}
        </span>
      </div>

      {/* Contact, on a note at the other side of the screen. */}
      <div className="absolute right-3 bottom-3 @3xl:right-[3%] @3xl:bottom-[5%]">
        <StickyNote tilt={2.5} colour="bg-[#bbf7d0]">
          <p className="font-semibold">Let’s work together</p>
          <button type="button" onClick={() => open({ id: "contact" })} className="mt-1 block text-left font-medium underline decoration-black/30 underline-offset-2">
            {profile.email}
          </button>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="mt-1 block underline decoration-black/30 underline-offset-2">
            LinkedIn ↗
          </a>
        </StickyNote>
      </div>

      {windows.map((win) => {
        const common = {
          id: win.id,
          active: win.id === front,
          layer: stack.indexOf(win.id) + 1,
          offset: moved[win.id],
          onMove: (offset: [number, number]) => setMoved((all) => ({ ...all, [win.id]: offset })),
          onFocus: () => open(win),
          onClose: () => close(win.id),
          full: Boolean(full[win.id]),
          onToggleSize: () => setFull((all) => ({ ...all, [win.id]: !all[win.id] })),
        };
        if (win.id === "cases")
          return (
            <Window key={win.id} title="Case studies" {...common}>
              <Finder current="cases" onOpen={open}>
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-x-2 gap-y-6 p-5 @3xl:p-7">
                  {studies.map((study) => (
                    <li key={study.slug}>
                      <button
                        type="button"
                        onClick={() => openStudy(study.slug)}
                        className="group flex w-full flex-col items-center gap-2 rounded-lg p-2 text-center outline-none focus-visible:bg-sky-500/15"
                      >
                        <span className="flex size-[72px] items-center justify-center rounded-[18px] bg-white shadow-[0_2px_6px_rgba(0,0,0,0.12)] ring-1 ring-black/5 transition group-hover:scale-105 group-active:scale-95">
                          <Image src={study.logo} alt="" width={120} height={60} className="h-auto max-h-8 w-auto max-w-[48px] object-contain" />
                        </span>
                        <span className="rounded px-1 text-[13px] font-medium group-focus-visible:bg-sky-600 group-focus-visible:text-white">
                          {study.client}
                        </span>
                        <span className="-mt-1.5 line-clamp-2 text-[11px] leading-snug text-neutral-500">{study.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </Finder>
            </Window>
          );
        if (win.id === "shots")
          return (
            <Window key={win.id} title="Design shots" {...common}>
              <Finder current="shots" onOpen={open} narrow>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-4 p-4 @3xl:grid-cols-[repeat(auto-fill,minmax(96px,1fr))]">
                  {artworks.map((shot, i) => (
                    <li key={shot.src}>
                      <button
                        type="button"
                        onClick={() => open({ id: `shot-${i}`, shot: i })}
                        className="group flex w-full flex-col items-center gap-1.5 rounded-lg p-1 outline-none focus-visible:bg-sky-500/15"
                      >
                        <Image
                          src={shot.src}
                          alt=""
                          width={240}
                          height={180}
                          sizes="160px"
                          className="aspect-[4/3] w-full rounded-[4px] object-cover shadow-[0_1px_3px_rgba(0,0,0,0.2)] transition group-hover:scale-[1.03]"
                        />
                        <span className="line-clamp-2 text-center text-[11px] leading-snug">{shot.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </Finder>
            </Window>
          );
        if (win.id === "cv")
          return (
            <Window
              key={win.id}
              title="Ion-Cazac-CV.pdf"
              {...common}
              tools={
                <a href={CV} download className="rounded-md bg-sky-600 px-2.5 py-1 text-[12px] font-medium text-white hover:bg-sky-700">
                  Download
                </a>
              }
            >
              <div className="relative size-full bg-neutral-500">
                <iframe src={`${CV}#view=FitH`} title="Ion Cazac's CV" className="size-full" />
                {/* Phones often show only a picture of a PDF's first page in a frame. */}
                <a
                  href={CV}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute right-3 bottom-3 rounded-full bg-black/75 px-3 py-1.5 text-[12px] text-white @3xl:hidden"
                >
                  Open full PDF ↗
                </a>
              </div>
            </Window>
          );
        if (win.id === "mail")
          return (
            <Window key={win.id} title="New Message" {...common}>
              <Compose variant="mac" onCancel={() => close(win.id)} />
            </Window>
          );
        if (win.id === "contact")
          return (
            <Window key={win.id} title="Contact" {...common}>
              <div className="grid size-full overflow-y-auto overscroll-contain bg-white @3xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] @3xl:overflow-hidden">
                <div className="border-b border-black/10 bg-[#f6f6f7] @3xl:overflow-y-auto @3xl:border-r @3xl:border-b-0">
                  <ContactDetails />
                </div>
                <div className="min-h-[420px] @3xl:min-h-0">
                  <Compose variant="mac" />
                </div>
              </div>
            </Window>
          );
        if (win.id === "notes")
          return (
            <Window key={win.id} title="Notes" {...common}>
              <Notes />
            </Window>
          );
        if ("slug" in win) {
          const study = studies.find((s) => s.slug === win.slug)!;
          return (
            <Window key={win.id} title={`${study.client} case study`} {...common} safari={`ioncazac.com/work/${study.slug}`}>
              <iframe src={`/work/${study.slug}`} title={`${study.client} case study`} className="size-full bg-white" />
            </Window>
          );
        }
        const shot = artworks[win.shot];
        return (
          <Window key={win.id} title={shot.title} {...common} dark>
            <div className="relative size-full">
              <Image src={shot.full.src} alt={shot.title} fill sizes="70vw" className="object-contain p-4" />
            </div>
          </Window>
        );
      })}
    </div>
  );
}

// The bar along the top: Ion's monogram where the system's logo would be, the
// usual menus (just words), and on the right Ion's status and the time.
function MenuBar({ live, onAvailable }: { live: boolean; onAvailable: () => void }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    if (!live) return;
    const tick = () =>
      setTime(
        new Date().toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).replace(",", ""),
      );
    tick();
    const timer = setInterval(tick, 20_000);
    return () => clearInterval(timer);
  }, [live]);
  return (
    <div className="relative z-20 flex h-7 items-center gap-4 bg-black/15 px-3 text-[12.5px] text-white backdrop-blur-xl [text-shadow:0_1px_1px_rgba(0,0,0,0.25)] @3xl:h-8 @3xl:px-4 @3xl:text-[13px]">
      <span className="flex size-5 items-center justify-center rounded-[5px] bg-white text-[9px] font-bold tracking-tight text-neutral-900 [text-shadow:none]">IC</span>
      <span className="font-semibold">Finder</span>
      {["File", "Edit", "View", "Go", "Window", "Help"].map((menu) => (
        <span key={menu} className="hidden @3xl:inline">
          {menu}
        </span>
      ))}
      {/* Ion's status; a click opens a new email to him. */}
      <button
        type="button"
        onClick={onAvailable}
        title="Write to Ion"
        className="-mx-1.5 ml-auto flex items-center gap-1.5 rounded-[5px] px-1.5 py-0.5 outline-none hover:bg-white/20 focus-visible:bg-white/25 active:bg-white/30"
      >
        <span aria-hidden className="size-2 rounded-full bg-emerald-400" />
        <span className="hidden @xl:inline">Available for new offers</span>
        <span className="sr-only @xl:hidden">Available for new offers: write to Ion</span>
      </button>
      <span className="tabular-nums">{time}</span>
    </div>
  );
}

function DesktopIcon({ label, icon, onOpen }: { label: string; icon: ReactNode; onOpen: () => void }) {
  return (
    <li>
      <button type="button" onClick={onOpen} className="group flex w-20 flex-col items-center gap-1 rounded-md p-1 outline-none @3xl:w-24">
        <span className="transition group-hover:scale-105 group-active:scale-95 group-focus-visible:rounded-md group-focus-visible:bg-black/20">{icon}</span>
        <span className="rounded px-1 text-center text-[11.5px] leading-tight font-medium text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.5)] group-focus-visible:bg-sky-600">
          {label}
        </span>
      </button>
    </li>
  );
}

// A window: title bar with the three dots (red closes), its content, and, as
// Safari, an address bar. Laptops: placed by PLACES and moved by dragging the
// title bar. Phones: fills the desktop under the menu bar.
function Window({
  id,
  title,
  active,
  layer,
  offset,
  onMove,
  onFocus,
  onClose,
  full,
  onToggleSize,
  tools,
  safari,
  dark = false,
  children,
}: {
  id: string;
  title: string;
  active: boolean;
  layer: number;
  offset?: [number, number];
  onMove: (offset: [number, number]) => void;
  onFocus: () => void;
  onClose: () => void;
  full: boolean;
  onToggleSize: () => void;
  tools?: ReactNode;
  safari?: string;
  dark?: boolean;
  children: ReactNode;
}) {
  const [left, top, width, height] = placeOf(id);
  const drag = useRef<{ x: number; y: number; from: [number, number] } | null>(null);

  const onPointerDown = (event: ReactPointerEvent) => {
    if (full || event.button !== 0 || (event.target as Element).closest("button, a")) return;
    drag.current = { x: event.clientX, y: event.clientY, from: offset ?? [0, 0] };
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: ReactPointerEvent) => {
    if (!drag.current) return;
    const { x, y, from } = drag.current;
    onMove([from[0] + event.clientX - x, Math.max(-200, from[1] + event.clientY - y)]);
  };
  const stop = () => {
    drag.current = null;
  };

  const style = {
    "--l": `${left}%`,
    "--t": `${top}%`,
    "--w": `${width}%`,
    "--h": `${height}%`,
    "--dx": `${offset?.[0] ?? 0}px`,
    "--dy": `${offset?.[1] ?? 0}px`,
    zIndex: layer,
  } as CSSProperties;

  return (
    <section
      aria-label={title}
      onPointerDownCapture={onFocus}
      style={style}
      className={`absolute flex flex-col overflow-hidden ring-1 ring-black/15 ${
        full
          ? "inset-x-0 top-7 bottom-0 @3xl:top-8"
          : "inset-x-1.5 top-9 bottom-1.5 rounded-[12px] @3xl:inset-auto @3xl:top-[var(--t)] @3xl:left-[var(--l)] @3xl:h-[var(--h)] @3xl:w-[var(--w)] @3xl:translate-x-[var(--dx)] @3xl:translate-y-[var(--dy)]"
      } ${
        active ? "shadow-[0_24px_70px_rgba(0,0,0,0.4)]" : "shadow-[0_12px_36px_rgba(0,0,0,0.22)]"
      } ${dark ? "bg-neutral-900 text-white" : "bg-white/85 backdrop-blur-2xl"}`}
    >
      <header
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stop}
        onPointerCancel={stop}
        onDoubleClick={(event) => {
          if (!(event.target as Element).closest("button, a")) onToggleSize();
        }}
        className={`relative flex h-11 shrink-0 items-center gap-3 border-b px-3.5 ${full ? "" : "@3xl:cursor-grab @3xl:active:cursor-grabbing"} ${
          dark ? "border-white/10 bg-neutral-800" : "border-black/10 bg-white/60"
        }`}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="group/close flex size-3 items-center justify-center rounded-full bg-[#ff5f57] ring-1 ring-black/10 outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <svg viewBox="0 0 8 8" className="size-[7px] opacity-0 group-hover/close:opacity-70 group-focus-visible/close:opacity-70" aria-hidden>
              <path d="M1.5 1.5l5 5M6.5 1.5l-5 5" stroke="#4d0000" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </button>
          <span aria-hidden className={`size-3 rounded-full ring-1 ring-black/10 ${active ? "bg-[#febc2e]" : "bg-neutral-300"}`} />
          <button
            type="button"
            onClick={onToggleSize}
            aria-label={full ? `Make ${title} smaller` : `Fill the screen with ${title}`}
            title={full ? "Make smaller" : "Fill the screen"}
            className={`group/size hidden size-3 items-center justify-center rounded-full ring-1 ring-black/10 outline-none focus-visible:ring-2 focus-visible:ring-sky-500 @3xl:flex ${active ? "bg-[#28c840]" : "bg-neutral-300 hover:bg-[#28c840]"}`}
          >
            <svg viewBox="0 0 8 8" className="size-[7px] opacity-0 group-hover/size:opacity-70 group-focus-visible/size:opacity-70" aria-hidden>
              <path d={full ? "M1 4.5h2.5V7M7 3.5H4.5V1" : "M1 7V3.5L4.5 7zM7 1v3.5L3.5 1z"} fill={full ? "none" : "#0a4d12"} stroke="#0a4d12" strokeWidth={full ? 1.2 : 0} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
        {safari ? (
          <>
            <span aria-hidden className="hidden text-[15px] text-neutral-400 @3xl:inline">
              ‹ ›
            </span>
            <p className="mx-auto flex h-7 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md bg-black/[0.06] px-3 text-[12.5px] text-neutral-600 @3xl:max-w-md">
              <svg viewBox="0 0 10 12" className="size-2.5 shrink-0" aria-hidden>
                <path d="M2.5 5V3.5a2.5 2.5 0 015 0V5M1.5 5h7v6h-7z" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              <span className="truncate">{safari}</span>
            </p>
            <a
              href={`/${safari.split("/").slice(1).join("/")}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Open in a new tab"
              className="rounded-md px-1.5 text-[15px] text-neutral-500 hover:bg-black/5 hover:text-neutral-900"
            >
              ↗
            </a>
          </>
        ) : (
          <>
            <p className={`min-w-0 flex-1 truncate text-center text-[13px] font-semibold ${dark ? "text-white/85" : "text-neutral-700"}`}>{title}</p>
            {tools ?? <span className="w-10" />}
          </>
        )}
      </header>
      <div data-lenis-prevent className="min-h-0 flex-1 overflow-hidden">
        {children}
      </div>
    </section>
  );
}

// Finder's sidebar (on laptops) beside a scrolling list of files.
function Finder({ current, onOpen, narrow = false, children }: { current: string; onOpen: (win: Win) => void; narrow?: boolean; children: ReactNode }) {
  const places: { id: "cases" | "shots" | "cv"; label: string }[] = [
    { id: "cases", label: "Case studies" },
    { id: "shots", label: "Design shots" },
    { id: "cv", label: "CV" },
  ];
  return (
    <div className="flex size-full">
      <nav aria-label="Places" className={`hidden w-36 shrink-0 border-r border-black/5 bg-black/[0.03] p-2.5 pt-3 ${narrow ? "" : "@3xl:block"}`}>
        <p className="px-2 pb-1 text-[11px] font-semibold text-neutral-400">Favourites</p>
        {places.map((place) => (
          <button
            key={place.id}
            type="button"
            onClick={() => onOpen({ id: place.id })}
            className={`flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-[13px] ${
              place.id === current ? "bg-black/[0.08] font-medium" : "hover:bg-black/5"
            }`}
          >
            <span aria-hidden className="text-sky-600">
              {place.id === "cv" ? "▤" : "▢"}
            </span>
            {place.label}
          </button>
        ))}
      </nav>
      <div className="min-w-0 flex-1 overflow-y-auto overscroll-contain bg-white/70">{children}</div>
    </div>
  );
}

// A blue folder, drawn here (not the system's icon).
function FolderIcon() {
  return (
    <svg viewBox="0 0 64 52" className="h-12 w-[60px] drop-shadow-[0_2px_3px_rgba(0,0,0,0.3)] @3xl:h-14 @3xl:w-[70px]" aria-hidden>
      <defs>
        <linearGradient id="folder-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fb3f5" />
          <stop offset="1" stopColor="#2b86dd" />
        </linearGradient>
        <linearGradient id="folder-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fd0ff" />
          <stop offset="1" stopColor="#4aa6ef" />
        </linearGradient>
      </defs>
      <path d="M2 8a4 4 0 014-4h16l5 5h31a4 4 0 014 4v33a4 4 0 01-4 4H6a4 4 0 01-4-4z" fill="url(#folder-back)" />
      <path d="M2 18a4 4 0 014-4h52a4 4 0 014 4v28a4 4 0 01-4 4H6a4 4 0 01-4-4z" fill="url(#folder-front)" />
      <path d="M2 18a4 4 0 014-4h52a4 4 0 014 4" fill="none" stroke="#fff" strokeOpacity=".45" />
    </svg>
  );
}

function PdfIcon() {
  return (
    <svg viewBox="0 0 44 56" className="h-12 w-[40px] drop-shadow-[0_2px_3px_rgba(0,0,0,0.3)] @3xl:h-14 @3xl:w-[46px]" aria-hidden>
      <path d="M4 0h26l14 14v38a4 4 0 01-4 4H4a4 4 0 01-4-4V4a4 4 0 014-4z" fill="#fff" />
      <path d="M30 0v10a4 4 0 004 4h10z" fill="#d9d9de" />
      <rect x="6" y="20" width="24" height="2.5" rx="1" fill="#c9c9ce" />
      <rect x="6" y="26" width="30" height="2.5" rx="1" fill="#c9c9ce" />
      <rect x="6" y="32" width="20" height="2.5" rx="1" fill="#c9c9ce" />
      <rect x="6" y="41" width="18" height="9" rx="2" fill="#e5483f" />
      <text x="15" y="48" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#fff" fontFamily="system-ui, sans-serif">
        PDF
      </text>
    </svg>
  );
}

// A sticky note on the desktop. With `onOpen` the whole note is a button.
function StickyNote({
  tilt,
  colour,
  onOpen,
  wide = false,
  children,
}: {
  tilt: number;
  colour: string;
  onOpen?: () => void;
  wide?: boolean;
  children: ReactNode;
}) {
  const body = (
    <span
      style={{ rotate: `${tilt}deg` }}
      className={`block w-40 p-3 text-left text-[12px] leading-snug text-neutral-800 shadow-[0_8px_18px_rgba(0,0,0,0.28)] @3xl:w-56 @3xl:p-4 @3xl:text-[14px] ${colour}`}
    >
      {children}
    </span>
  );
  if (!onOpen) return <div className={wide ? "hidden @3xl:block" : ""}>{body}</div>;
  return (
    <button type="button" onClick={onOpen} className="block rounded-sm transition outline-none hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-white">
      {body}
    </button>
  );
}

// Notes: every recommendation as a note, the list on the left (laptops) and
// the open one on the right. On phones, the open note with arrows between them.
function Notes() {
  const [index, setIndex] = useState(0);
  const note = testimonials[index];
  return (
    <div className="flex size-full bg-white">
      <ul className="hidden w-80 shrink-0 overflow-y-auto overscroll-contain border-r border-black/10 bg-[#f6f5f2] p-2 @3xl:block">
        {testimonials.map((t, i) => (
          <li key={t.name}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className={`w-full rounded-md px-3 py-2.5 text-left ${i === index ? "bg-[#f8d66d]" : "hover:bg-black/5"}`}
            >
              <span className="block truncate text-[13px] font-semibold">{t.name}</span>
              <span className="mt-0.5 block text-[12px] leading-snug text-neutral-600">{t.quote}</span>
            </button>
          </li>
        ))}
      </ul>
      <article className="min-w-0 flex-1 overflow-y-auto overscroll-contain p-6 @3xl:p-10">
        <div className="flex items-center gap-3">
          <Image src={note.photo} alt="" width={88} height={88} className="size-11 rounded-full object-cover" />
          <div className="min-w-0">
            <h3 className="truncate text-[17px] font-semibold">{note.name}</h3>
            <p className="truncate text-[13px] text-neutral-500">
              {note.role} {note.company}
            </p>
          </div>
        </div>
        <blockquote className="mt-6 text-[20px] leading-[1.4] tracking-[-0.01em] @3xl:text-[24px]">“{note.quote}”</blockquote>
        <a href={profile.recommendationsUrl} target="_blank" rel="noreferrer" className="mt-6 inline-block text-[13px] font-medium text-sky-700 hover:underline">
          All recommendations on LinkedIn ↗
        </a>
        <div className="mt-8 flex gap-2 @3xl:hidden">
          <button
            type="button"
            onClick={() => setIndex((index + testimonials.length - 1) % testimonials.length)}
            className="rounded-full bg-black/5 px-3 py-1.5 text-[13px]"
          >
            ← Previous
          </button>
          <button type="button" onClick={() => setIndex((index + 1) % testimonials.length)} className="rounded-full bg-black/5 px-3 py-1.5 text-[13px]">
            Next →
          </button>
        </div>
      </article>
    </div>
  );
}

// An app's icon: its mark on a rounded square, with a small lock.
export function AppIcon({ app, size = "size-12 rounded-[13px] @3xl:size-[52px]" }: { app: App; size?: string }) {
  return (
    <span className="relative block">
      <span
        style={{ background: app.bg, color: app.fg }}
        className={`flex items-center justify-center shadow-[0_2px_6px_rgba(0,0,0,0.3)] ring-1 ring-black/10 ${size}`}
      >
        {app.d ? (
          <svg viewBox="0 0 24 24" className="size-[52%]" aria-hidden>
            <path d={app.d} fill="currentColor" />
          </svg>
        ) : (
          <svg viewBox="0 0 38 57" className="h-[56%]" aria-hidden>
            <path d="M0 9.5A9.5 9.5 0 0 1 9.5 0H19V19H9.5A9.5 9.5 0 0 1 0 9.5Z" fill="#f24e1e" />
            <path d="M19 0H28.5A9.5 9.5 0 0 1 28.5 19H19Z" fill="#ff7262" />
            <path d="M0 28.5A9.5 9.5 0 0 1 9.5 19H19V38H9.5A9.5 9.5 0 0 1 0 28.5Z" fill="#a259ff" />
            <circle cx="28.5" cy="28.5" r="9.5" fill="#1abcfe" />
            <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19V47.5A9.5 9.5 0 0 1 0 47.5Z" fill="#0acf83" />
          </svg>
        )}
      </span>
      <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.35)]">
        <LockGlyph className="size-3 text-neutral-700" />
      </span>
    </span>
  );
}

export function LockGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 14" className={className} aria-hidden>
      <path d="M3.25 6V4.25a2.75 2.75 0 015.5 0V6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="1.5" y="6" width="9" height="7" rx="1.6" fill="currentColor" />
    </svg>
  );
}
