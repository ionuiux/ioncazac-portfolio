"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Tiles marked `data-reveal` fade in as they scroll into view, like the work grid
// on inakisoria.com: each one waits until its image has loaded, and tiles that
// arrive together are staggered 40ms apart. The fade itself is in globals.css.
// Rendered on every page that has tiles; it re-checks on each page change, and
// also picks up tiles that appear later (a part of the page drawn again), which
// would otherwise stay invisible.
export function RevealOnScroll() {
  const pathname = usePathname();
  useEffect(() => {
    const reveal = (entries: IntersectionObserverEntry[], observer: IntersectionObserver) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        const show = () => target.classList.add("is-in");
        const image = target.querySelector("img");
        if (!image || image.complete) show();
        else {
          image.addEventListener("load", show, { once: true });
          image.addEventListener("error", show, { once: true });
        }
      });
    };
    // Tiles start fading in just before they reach the screen; blocks that
    // slide up (`.rise`) and stickers that pop in (`.pop`) wait until they are
    // well inside it, so the movement is seen.
    const observer = new IntersectionObserver(reveal, { threshold: 0.2, rootMargin: "150px 0px" });
    const riseObserver = new IntersectionObserver(reveal, { threshold: 0.15, rootMargin: "0px 0px -12% 0px" });
    const late = (tile: HTMLElement) => tile.classList.contains("rise") || tile.classList.contains("pop");
    const watched = new WeakSet<Element>();
    const watch = () => {
      document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)").forEach((tile) => {
        if (watched.has(tile)) return;
        watched.add(tile);
        const position = [...(tile.parentElement?.children ?? [])].indexOf(tile);
        tile.style.setProperty("--d", String(position % 12));
        (late(tile) ? riseObserver : observer).observe(tile);
      });
    };
    watch();
    // Tiles added to the page after this ran get the same treatment (only when
    // something added is or holds a tile, so text updates cost nothing).
    const isTile = (node: Node) => node instanceof Element && (node.matches("[data-reveal]") || node.querySelector("[data-reveal]") !== null);
    const added = new MutationObserver((changes) => {
      if (changes.some((change) => [...change.addedNodes].some(isTile))) watch();
    });
    added.observe(document.body, { childList: true, subtree: true });
    return () => {
      added.disconnect();
      observer.disconnect();
      riseObserver.disconnect();
    };
  }, [pathname]);

  return null;
}
