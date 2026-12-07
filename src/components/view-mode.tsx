"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { smoothScroller } from "@/components/smooth-scroll";

// The homepage has two views, switched from the top bar:
//   - "laptop" (the default): the intro, then the laptop whose screen becomes
//     a desktop (an iPhone on phones). The page ends there, and Contact
//     opens as a window on it.
//   - "list": the earlier long page, with everything one scroll away.
// Both are in the page's HTML (so search engines and AI tools read all of it);
// the other one is hidden.
type Mode = "laptop" | "list";
const ModeContext = createContext<{ mode: Mode; setMode: (mode: Mode) => void; openContact: () => void }>({
  mode: "laptop",
  setMode: () => {},
  openContact: () => {},
});

export function ViewModes({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<Mode>("laptop");
  const setMode = (next: Mode) => {
    if (next === mode) return;
    setModeState(next);
    // Start the other view from the top, like a new page.
    smoothScroller.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  };

  // Laptop view: Contact first glides to the end of the page, where the
  // desktop (or the iPhone) fills the screen, then opens Contact there.
  const openContact = () => glideToDesktop(() => window.dispatchEvent(new Event("ion:contact")));

  return <ModeContext.Provider value={{ mode, setMode, openContact }}>{children}</ModeContext.Provider>;
}

// Glides down to the end of the page, slowly enough that the laptop's lid
// opening and its screen growing to fill the window play out on the way, then
// runs `then`. Without smooth scrolling (reduced motion) it jumps.
export function glideToDesktop(then?: () => void) {
  const bottom = () => document.documentElement.scrollHeight - window.innerHeight;
  const distance = bottom() - window.scrollY;
  if (distance <= 4) return then?.();
  const lenis = smoothScroller.current;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    if (then) setTimeout(then, 150);
  };
  if (lenis) {
    // Longer trips take a little longer, between about 1.8 and 3 seconds.
    const duration = Math.min(3, Math.max(1.8, distance / 900));
    lenis.scrollTo(bottom(), { duration, easing: easeInOutCubic, force: true, lock: true, onComplete: finish });
    setTimeout(finish, duration * 1000 + 600);
  } else {
    window.scrollTo(0, bottom());
    finish();
  }
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// "Explore case studies" and "Work" in the laptop view: the glide down to the desktop.
export function DesktopLink({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <a
      href="#desktop"
      className={className}
      onClick={(event) => {
        event.preventDefault();
        glideToDesktop(() => history.replaceState(null, "", "#desktop"));
      }}
    >
      {children}
    </a>
  );
}

// Shows its children only in one of the two views.
export function ModeOnly({ mode, children }: { mode: Mode; children: ReactNode }) {
  const current = useContext(ModeContext).mode;
  return <div hidden={current !== mode}>{children}</div>;
}

// The two small icons in the top bar: a laptop and a list.
export function ViewToggle() {
  const { mode, setMode } = useContext(ModeContext);
  const options: { value: Mode; label: string; icon: ReactNode }[] = [
    {
      value: "laptop",
      label: "Laptop view",
      icon: (
        <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
          <rect x="3" y="3" width="10" height="7" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M1.5 12.5h13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      value: "list",
      label: "List view",
      icon: (
        <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
          <path d="M5.5 4h8M5.5 8h8M5.5 12h8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="2.5" cy="4" r="1" fill="currentColor" />
          <circle cx="2.5" cy="8" r="1" fill="currentColor" />
          <circle cx="2.5" cy="12" r="1" fill="currentColor" />
        </svg>
      ),
    },
  ];
  return (
    <div role="group" aria-label="Page view" className="flex shrink-0 items-center rounded-full bg-subtle p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-label={option.label}
          aria-pressed={mode === option.value}
          onClick={() => setMode(option.value)}
          className={`flex size-6 items-center justify-center rounded-full transition sm:size-7 ${
            mode === option.value ? "bg-white text-foreground shadow-[0_1px_3px_rgba(0,0,0,0.15)]" : "text-muted hover:text-foreground"
          }`}
        >
          {option.icon}
        </button>
      ))}
    </div>
  );
}

// A link to Contact: the footer in the list view, the pop-up in the laptop view.
export function ContactLink({ className, children }: { className?: string; children: ReactNode }) {
  const { mode, openContact } = useContext(ModeContext);
  return (
    <a
      href="#contact"
      className={className}
      onClick={(event) => {
        if (mode !== "laptop") return;
        event.preventDefault();
        openContact();
      }}
    >
      {children}
    </a>
  );
}

// A link to the case studies: the desktop in the laptop view, the row of cards in the list view.
export function WorkLink({ className, children }: { className?: string; children: ReactNode }) {
  const { mode } = useContext(ModeContext);
  if (mode === "laptop") return <DesktopLink className={className}>{children}</DesktopLink>;
  return (
    <a href="#work" className={className}>
      {children}
    </a>
  );
}
