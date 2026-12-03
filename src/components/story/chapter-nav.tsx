"use client";

import { useEffect, useRef, useState } from "react";

type Item = { key: string; short: string; number: number };

// The case study's chapters as a bar fixed to the top of the screen, shown once
// the first chapter starts (so it stays out of the way of the opening hero).
// Each chapter is a link to its header; the one being read is highlighted, the
// ones already read are marked, and a line along the bottom fills as the reader
// moves through the case study. On phones the row scrolls sideways and keeps
// the current chapter in view.
export function ChapterNav({ client, chapters }: { client: string; chapters: Item[] }) {
  const bar = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLOListElement>(null);
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const heads = chapters.map((chapter) => document.getElementById(`chapter-${chapter.key}`));
      const first = heads[0];
      if (!first) return;
      const height = window.innerHeight;
      // Where the reader is: a line a third of the way down the screen.
      const line = window.scrollY + height / 3;
      const start = first.getBoundingClientRect().top + window.scrollY;
      // The case study ends where the page's last part (the footer) begins.
      const footer = document.getElementById("contact");
      const end = footer ? footer.getBoundingClientRect().top + window.scrollY : document.documentElement.scrollHeight;
      setShown(first.getBoundingClientRect().top < height * 0.8 && (footer ? footer.getBoundingClientRect().top > height * 0.5 : true));
      let current = 0;
      heads.forEach((head, i) => {
        if (head && head.getBoundingClientRect().top + window.scrollY <= line) current = i;
      });
      setActive(current);
      if (bar.current) {
        const progress = Math.min(1, Math.max(0, (line - start) / Math.max(1, end - start)));
        bar.current.style.transform = `scaleX(${progress})`;
      }
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [chapters]);

  // On phones, keep the current chapter in view in the sideways row.
  useEffect(() => {
    const list = row.current;
    const item = list?.children[active] as HTMLElement | undefined;
    if (!list || !item) return;
    // Measured from the row itself (offsetLeft would count from the bar, which
    // has side padding, and leave the chip off centre).
    const offset = item.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft;
    list.scrollTo({ left: offset - list.clientWidth / 2 + item.offsetWidth / 2, behavior: "smooth" });
  }, [active]);

  return (
    <nav
      aria-label="Case study chapters"
      className={`fixed inset-x-0 top-0 z-50 border-b border-line bg-background/90 backdrop-blur-md transition-transform duration-500 ease-out ${
        shown ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="flex h-12 items-center gap-6 px-5 sm:px-6">
        <p className="hidden shrink-0 text-[13px] font-semibold lg:block">{client}</p>
        <ol ref={row} className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] lg:justify-end">
          {chapters.map((chapter, i) => (
            <li key={chapter.key} className="shrink-0">
              <a
                href={`#chapter-${chapter.key}`}
                aria-current={i === active ? "location" : undefined}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] whitespace-nowrap transition-colors ${
                  i === active
                    ? "bg-[var(--accent)] font-semibold text-white"
                    : i < active
                      ? "font-medium text-foreground hover:bg-subtle"
                      : "text-muted hover:bg-subtle hover:text-foreground"
                }`}
              >
                <span className={`tabular-nums ${i === active ? "opacity-70" : "opacity-60"}`}>{String(chapter.number).padStart(2, "0")}</span>
                {chapter.short}
              </a>
            </li>
          ))}
        </ol>
      </div>
      {/* How far through the case study the reader is. */}
      <div className="h-0.5 bg-line">
        <div ref={bar} className="h-full origin-left scale-x-0 bg-[var(--accent)]" />
      </div>
    </nav>
  );
}
