"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/motion";
import { useScrollProgress } from "./story/use-scroll-progress";

// A row of cards that the page scrolls sideways. When the section reaches the
// top of the screen it pins there, and scrolling down moves the row from left to
// right, one pixel across for each pixel down, until the last card is in view;
// then the page carries on down as normal. A counter and a thin line under the
// row show how far along it is. The pinned part is only as tall as what's in it
// (so the next section follows close behind once it lets go), and the section is
// exactly that tall plus the row's overflow, measured from the cards themselves
// (and again when anything changes size).
//
// Before the page's script runs, and for visitors who ask for less motion, the
// row simply scrolls sideways by swipe or trackpad, without pinning.
export function HorizontalScroll({ head, count, children }: { head: ReactNode; count: number; children: ReactNode }) {
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const distance = useRef(0);
  const [height, setHeight] = useState(0);
  // Where the pinning ends, as a share of the screen's height: when the section's
  // bottom reaches the bottom of the pinned part.
  const [end, setEnd] = useState(1);

  // How far the row reaches past the right edge of the screen, and how tall the
  // pinned part is.
  useEffect(() => {
    const row = track.current;
    const pin = stage.current;
    if (!row || !pin) return;
    const measure = () => {
      // Measured on screen: the row and its cards move together, so the gap
      // between the row's left edge and the last card's right edge is the same
      // wherever the row has slid to.
      const last = row.lastElementChild;
      const padding = parseFloat(getComputedStyle(row).paddingRight) || 0;
      const reach = last ? last.getBoundingClientRect().right - row.getBoundingClientRect().left + row.scrollLeft + padding : row.scrollWidth;
      distance.current = Math.max(0, reach - row.clientWidth);
      const tall = pin.offsetHeight;
      setHeight(distance.current > 0 ? tall + distance.current : 0);
      setEnd(Math.min(1, tall / window.innerHeight));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    observer.observe(pin);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const pinned = !reduced && height > 0;

  const section = useScrollProgress<HTMLDivElement>((progress) => {
    const row = track.current;
    if (!row) return;
    row.style.transform = pinned ? `translate3d(${(-progress * distance.current).toFixed(1)}px, 0, 0)` : "";
    if (bar.current) bar.current.style.transform = `scaleX(${pinned ? progress : 0})`;
    if (counter.current) {
      const at = pinned ? Math.min(count, Math.floor(progress * (count - 1) + 0.5) + 1) : 1;
      counter.current.textContent = `${String(at).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
    }
  }, 0, end);

  return (
    <div ref={section} style={pinned ? { height } : undefined}>
      {/* Runs edge to edge across the screen, so the cards slide in and out at its edges. */}
      <div
        ref={stage}
        className={`-mx-[var(--side)] ${pinned ? "sticky top-0 flex flex-col overflow-hidden pt-14" : ""}`}
      >
        <div className="px-[var(--side)]">{head}</div>
        <div
          ref={track}
          className={`flex gap-4 px-[var(--side)] sm:gap-6 ${pinned ? "will-change-transform" : "snap-x snap-mandatory overflow-x-auto pb-4"}`}
        >
          {children}
        </div>
        {pinned && (
          <div aria-hidden className="mt-6 flex items-center gap-4 px-[var(--side)] text-[13px] text-muted tabular-nums sm:mt-8">
            <span ref={counter}>01 / {String(count).padStart(2, "0")}</span>
            <span className="relative h-px flex-1 bg-line">
              <span ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-foreground" />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
