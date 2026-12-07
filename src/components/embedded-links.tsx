"use client";

import { useEffect } from "react";

// A case study opened in the homepage's Safari window is this same site in a
// frame. There, links to other pages open in the whole browser window instead
// of inside the little one (in-page links, like the chapter bar, stay put).
export function EmbeddedLinks() {
  useEffect(() => {
    if (window.self === window.top) return;
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (link && !link.getAttribute("href")!.startsWith("#") && !link.hasAttribute("download")) link.setAttribute("target", "_top");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
