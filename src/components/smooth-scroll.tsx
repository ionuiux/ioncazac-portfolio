"use client";

import { useEffect } from "react";
import type Lenis from "lenis";
import { ReactLenis, useLenis } from "lenis/react";
import { useReducedMotion } from "@/lib/motion";

// Smooth scrolling set up exactly like inakisoria.com: Lenis 1.3.4 with lerp 0.1,
// so each frame the page covers 10% of the distance left to where the wheel or
// trackpad sent it, and eases to a stop. In-page links (Back to top, Get in touch)
// glide the same way. Touch scrolling on phones stays native, as on that site.
// Visitors who ask for less motion keep the browser's normal scrolling.
export function SmoothScroll() {
  const reducedMotion = useReducedMotion(true);
  if (reducedMotion) return null;
  return (
    // In-page links land 56px lower, below the homepage's sticky top bar (the
    // same height as its h-14; scroll-margin does this when Lenis is off).
    <ReactLenis root options={{ lerp: 0.1, anchors: { offset: -56 } }}>
      <StopGlideOnNavigation />
    </ReactLenis>
  );
}

// The page's Lenis, for code outside the ReactLenis tree (the homepage's
// "Explore case studies" glide, see view-mode.tsx). Empty with reduced motion.
export const smoothScroller: { current: Lenis | null } = { current: null };

// Opening another page mid-glide would otherwise carry the glide onto it, pulling
// the new page away from the top. So clicking a link, or Back/Forward, first
// stops the glide where it is (stop + start resets Lenis to the current position).
function StopGlideOnNavigation() {
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis) return;
    smoothScroller.current = lenis;
    const stopGlide = () => {
      lenis.stop();
      lenis.start();
    };
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("a[href]")) stopGlide();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", stopGlide);
    return () => {
      smoothScroller.current = null;
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", stopGlide);
    };
  }, [lenis]);
  return null;
}
