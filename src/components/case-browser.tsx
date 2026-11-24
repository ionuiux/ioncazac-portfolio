"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLenis } from "lenis/react";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "@/lib/motion";
import { useScrollProgress } from "./story/use-scroll-progress";

export type CaseTab = {
  slug: string;
  client: string;
  // The short name on the tab.
  tab: string;
  title: string;
  year: string;
  tags: string[];
  metrics: { value: string; label: string }[];
  cover: string;
  coverPosition?: string;
  background: string;
  foreground: string;
};

// How much page scroll (in % of the screen height) each case study gets while
// the window stays pinned.
const SHARE = 60;
// Every switch is one timed animation, never stopped half-way by the scroll:
// the window's colour blends to the next brand colour, the old case study
// slides up and fades, the new one rises in a moment later.
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
// The expand animation on click (it matches the transition in Opening).
const EXPAND = "0.75s cubic-bezier(0.76, 0, 0.24, 1)";

// The case studies in one browser-like window: a row of tabs, one per company in
// its brand colour, and the open case study under them. Scrolling through the
// section moves on to the next case study; a tab switches straight to its
// case study; clicking the open one grows the window to fill the screen, then
// opens the case study page. Visitors who ask for less motion get the same
// window without pinning or animation.
export function CaseBrowser({ cases }: { cases: CaseTab[] }) {
  const reduced = useReducedMotion();
  const lenis = useLenis();
  const count = cases.length;
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  // While a tab click moves the page, the scroll mustn't switch tabs on its own.
  const locked = useRef(false);
  const unlock = useRef(0);
  const panel = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [opening, setOpening] = useState<{ item: CaseTab; rect: DOMRect } | null>(null);

  const select = (index: number) => {
    activeRef.current = index;
    setActive(index);
  };

  // Each case study has an equal share of the pinned scroll.
  const section = useScrollProgress<HTMLElement>((progress) => {
    if (reduced || locked.current) return;
    const index = Math.min(count - 1, Math.floor(progress * count));
    if (index !== activeRef.current) select(index);
  });

  // Coming back to this page (Back button) shows the window, not the finished
  // expand animation.
  useEffect(
    () => () => {
      setOpening(null);
      window.clearTimeout(unlock.current);
    },
    [],
  );

  // A tab switches straight to its case study. The page then moves to that case
  // study's part of the scroll, so scrolling carries on from there: instantly
  // while the window is pinned (nothing on screen moves), smoothly otherwise.
  const show = (index: number) => {
    if (index === activeRef.current) return;
    select(index);
    const element = section.current;
    if (reduced || !element) return;
    const box = element.getBoundingClientRect();
    const pinned = box.top <= 1 && box.bottom >= window.innerHeight - 1;
    const target = window.scrollY + box.top + ((index + 0.5) / count) * (box.height - window.innerHeight);
    locked.current = true;
    window.clearTimeout(unlock.current);
    unlock.current = window.setTimeout(() => (locked.current = false), pinned ? 200 : 1500);
    if (lenis) lenis.scrollTo(target, pinned ? { immediate: true } : { duration: 1.1 });
    else window.scrollTo({ top: target, behavior: pinned ? "instant" : "smooth" });
  };

  // Left and right arrow keys move between tabs, like any tab list.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const move = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!move) return;
    event.preventDefault();
    const next = (activeRef.current + move + count) % count;
    show(next);
    tabs.current[next]?.focus();
  };

  const open = (event: MouseEvent<HTMLAnchorElement>, index: number) => {
    // New tab, new window and the like keep working as normal links.
    if (reduced || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const box = panel.current?.getBoundingClientRect();
    if (!box) return;
    event.preventDefault();
    setOpening({ item: cases[index], rect: box });
  };

  const current = cases[active];
  const first = active === 0;
  const last = active === count - 1;
  const frame = (
    <div className="flex h-full flex-col">
      <div role="tablist" aria-label="Case studies" onKeyDown={onKeyDown} className="relative flex h-[30px] shrink-0 sm:h-[40px]">
        {cases.map((item, i) => (
          <Tab
            key={item.slug}
            item={item}
            index={i}
            count={count}
            selected={i === active}
            animate={!reduced}
            buttonRef={(node) => {
              tabs.current[i] = node;
            }}
            onSelect={() => show(i)}
          />
        ))}
      </div>
      <div
        ref={panel}
        id="case-panel"
        role="tabpanel"
        aria-labelledby={`case-tab-${current.slug}`}
        className={`relative min-h-0 flex-1 overflow-hidden rounded-[22px] sm:rounded-[32px] ${first ? "rounded-tl-none sm:rounded-tl-none" : ""} ${
          last ? "rounded-tr-none sm:rounded-tr-none" : ""
        }`}
        style={{
          background: current.background,
          transition: reduced ? "none" : `background-color 0.6s ${EASE}, border-radius 0.3s ${EASE}`,
        }}
      >
        {cases.map((item, i) => (
          <Slide
            key={item.slug}
            item={item}
            state={i < active ? "before" : i > active ? "after" : "current"}
            animate={!reduced}
            priority={i === 0}
            onOpen={(event) => open(event, i)}
          />
        ))}
      </div>
    </div>
  );

  if (reduced) {
    return <div className="h-[80svh] max-h-[760px] pt-6">{frame}</div>;
  }

  return (
    <section ref={section} style={{ height: `${count * SHARE + 100}svh` }}>
      <div className="sticky top-0 h-svh">
        <div className="absolute inset-x-0 top-[11svh] bottom-[4svh]">{frame}</div>
      </div>
      {opening && createPortal(<Opening item={opening.item} rect={opening.rect} />, document.body)}
    </section>
  );
}

// One tab, in its company's colour, numbered so it's easy to see how many there
// are. The open tab is taller and joins the window, flaring out at its foot like
// a browser tab; the others sit a little above it as separate tabs.
function Tab({
  item,
  index,
  count,
  selected,
  animate,
  buttonRef,
  onSelect,
}: {
  item: CaseTab;
  index: number;
  count: number;
  selected: boolean;
  animate: boolean;
  buttonRef: (node: HTMLButtonElement | null) => void;
  onSelect: () => void;
}) {
  const first = index === 0;
  const last = index === count - 1;
  const shape = selected
    ? first
      ? "inset-x-0 h-[calc(100%+1px)] rounded-tr-[14px] sm:rounded-tr-[18px]"
      : last
        ? "inset-x-0 h-[calc(100%+1px)] rounded-tl-[14px] sm:rounded-tl-[18px]"
        : "inset-x-0 h-[calc(100%+1px)] rounded-t-[14px] sm:rounded-t-[18px]"
    : "inset-x-[2px] h-[calc(100%-6px)] rounded-[12px] hover:brightness-[1.06] sm:inset-x-[3px] sm:rounded-[14px]";
  return (
    <div className="relative min-w-0 flex-1">
      <button
        ref={buttonRef}
        id={`case-tab-${item.slug}`}
        type="button"
        role="tab"
        aria-selected={selected}
        aria-controls="case-panel"
        tabIndex={selected ? 0 : -1}
        onClick={onSelect}
        className={`absolute top-0 flex items-center justify-center gap-1.5 px-3 text-[12px] leading-none font-semibold tracking-[-0.01em] outline-offset-2 sm:gap-2 sm:text-[14px] ${
          selected ? "z-10" : ""
        } ${shape}`}
        style={{
          background: item.background,
          color: item.foreground,
          transition: animate ? `height 0.35s ${EASE}, border-radius 0.35s ${EASE}, left 0.35s ${EASE}, right 0.35s ${EASE}, filter 0.2s ease` : "none",
        }}
      >
        <span className="opacity-60 tabular-nums">{String(index + 1).padStart(2, "0")}</span>
        <span className="truncate">{item.tab}</span>
        {selected && <Flares first={first} last={last} colour={item.background} />}
      </button>
    </div>
  );
}

// The small curves where the open tab meets the window (none on the outer side
// of the first and last tabs, which run straight up from the window's edges).
function Flares({ first, last, colour }: { first: boolean; last: boolean; colour: string }) {
  const flare = "pointer-events-none absolute bottom-0 size-2 sm:size-2.5";
  return (
    <>
      {!first && (
        <span aria-hidden className={`${flare} right-full`} style={{ background: `radial-gradient(circle at 0 0, transparent 70%, ${colour} 71%)` }} />
      )}
      {!last && (
        <span aria-hidden className={`${flare} left-full`} style={{ background: `radial-gradient(circle at 100% 0, transparent 70%, ${colour} 71%)` }} />
      )}
    </>
  );
}

// One case study in the window: tags, title and key results on the left, the
// picture on the right (on phones, one under another). Case studies before the
// open one wait just above it, the ones after just below, both hidden, so every
// switch slides in the direction of travel.
function Slide({
  item,
  state,
  animate,
  priority,
  onOpen,
}: {
  item: CaseTab;
  state: "before" | "current" | "after";
  animate: boolean;
  priority: boolean;
  onOpen: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const shown = state === "current";
  const offset = state === "before" ? -28 : state === "after" ? 28 : 0;
  // Leaving is quick; arriving waits a moment, so the two never blur together.
  const delay = shown ? 0.12 : 0;
  return (
    <Link
      href={`/work/${item.slug}`}
      onClick={onOpen}
      aria-hidden={!shown}
      tabIndex={shown ? 0 : -1}
      aria-label={`${item.client}: ${item.title}`}
      className="group absolute inset-0 flex flex-col gap-4 p-4 pt-5 outline-offset-[-4px] sm:p-8 lg:grid lg:grid-cols-12 lg:gap-10"
      style={{
        color: item.foreground,
        opacity: shown ? 1 : 0,
        transform: `translate3d(0, ${offset}px, 0)`,
        pointerEvents: shown ? "auto" : "none",
        transition: animate ? `opacity 0.5s ${EASE} ${delay}s, transform 0.75s ${EASE} ${delay}s` : "none",
      }}
    >
      <div className="flex min-h-0 flex-col lg:col-span-5 lg:py-2">
        <div className="flex items-center justify-between gap-4 text-[13px] sm:text-[14px]">
          <span className="truncate font-semibold">
            {item.client} <span className="font-normal opacity-70">· {item.year}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1.5 font-semibold">
            <span className="hidden sm:inline">View case study</span>
            <span className="sm:hidden">Open</span>
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </span>
        </div>
        <ul className="mt-4 flex flex-wrap gap-1.5 sm:mt-8">
          {item.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-[color-mix(in_srgb,currentColor_35%,transparent)] px-2.5 py-1 text-[11px] leading-none font-medium sm:text-[12px]"
            >
              {tag}
            </li>
          ))}
        </ul>
        <h3 className="mt-3 text-[24px] leading-[1.06] font-semibold tracking-[-0.035em] text-balance sm:mt-5 sm:text-5xl xl:text-[3.4rem]">
          {item.title}
        </h3>
        {item.metrics.length > 0 && (
          <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-[color-mix(in_srgb,currentColor_22%,transparent)] pt-3 sm:mt-auto sm:gap-5 sm:pt-6">
            {item.metrics.map((metric) => (
              <div key={metric.label} className="flex min-w-0 flex-col-reverse justify-end">
                <dt className="mt-1 line-clamp-2 text-[11px] leading-snug opacity-75 sm:mt-2 sm:line-clamp-none sm:text-[13px]">{metric.label}</dt>
                <dd className="text-[22px] leading-none font-semibold tracking-[-0.04em] tabular-nums sm:text-4xl xl:text-5xl">{metric.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-[14px] sm:rounded-[20px] lg:col-span-7 lg:h-full">
        {/* The picture settles from a slight zoom as its case study arrives. */}
        <div
          className="absolute inset-0"
          style={{ transform: shown ? "scale(1)" : "scale(1.06)", transition: animate ? `transform 1.1s ${EASE} ${delay}s` : "none" }}
        >
          <Image
            src={item.cover}
            alt=""
            fill
            sizes="(min-width: 1024px) 58vw, 100vw"
            priority={priority}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            style={item.coverPosition ? { objectPosition: item.coverPosition } : undefined}
          />
        </div>
      </div>
    </Link>
  );
}

// The open case study's window, copied onto the page above everything: it grows
// from where the window is to the whole screen, its colour then fades to the
// white of the case study page, and the case study opens.
function Opening({ item, rect }: { item: CaseTab; rect: DOMRect }) {
  const router = useRouter();
  const href = `/work/${item.slug}`;
  const [phase, setPhase] = useState<"start" | "grow" | "fade">("start");

  useEffect(() => {
    router.prefetch(href);
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setPhase("grow"));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [router, href]);

  const grown = phase !== "start";
  return (
    <div
      aria-hidden
      className="fixed z-[100] flex flex-col items-center justify-center overflow-hidden px-6 text-center"
      style={{
        top: grown ? 0 : rect.top,
        left: grown ? 0 : rect.left,
        width: grown ? window.innerWidth : rect.width,
        height: grown ? window.innerHeight : rect.height,
        borderRadius: grown ? 0 : window.innerWidth >= 640 ? 32 : 22,
        background: phase === "fade" ? "#ffffff" : item.background,
        color: item.foreground,
        transition: `top ${EXPAND}, left ${EXPAND}, width ${EXPAND}, height ${EXPAND}, border-radius ${EXPAND}, background-color 0.35s ease`,
      }}
      onTransitionEnd={(event) => {
        if (event.target !== event.currentTarget) return;
        if (phase === "grow" && event.propertyName === "height") setPhase("fade");
        if (phase === "fade" && event.propertyName === "background-color") router.push(href);
      }}
    >
      <p
        className="max-w-[22ch] text-[26px] leading-[1.05] font-semibold tracking-[-0.035em] text-balance transition-opacity duration-300 sm:text-6xl"
        style={{ opacity: phase === "fade" ? 0 : 1 }}
      >
        {item.title}
      </p>
    </div>
  );
}
