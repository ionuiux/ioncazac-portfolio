"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useLenis } from "lenis/react";

// The homepage has two views, switched from the top bar:
//   - "laptop" (the default): the intro, then the laptop whose screen becomes
//     a desktop. The page ends there, and Contact opens as a pop-up.
//   - "list": the earlier long page, with everything one scroll away.
// Both are in the page's HTML (so search engines and AI tools read all of it);
// the other one is hidden.
type Mode = "laptop" | "list";
const ModeContext = createContext<{ mode: Mode; setMode: (mode: Mode) => void; openContact: () => void }>({
  mode: "laptop",
  setMode: () => {},
  openContact: () => {},
});

export function ViewModes({ contact, children }: { contact: ReactNode; children: ReactNode }) {
  const [mode, setModeState] = useState<Mode>("laptop");
  const dialog = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();

  const setMode = (next: Mode) => {
    if (next === mode) return;
    setModeState(next);
    // Start the other view from the top, like a new page.
    lenis?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  };

  // The page shouldn't glide behind the pop-up.
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const onClose = () => lenis?.start();
    node.addEventListener("close", onClose);
    return () => node.removeEventListener("close", onClose);
  }, [lenis]);

  const openContact = () => {
    lenis?.stop();
    dialog.current?.showModal();
  };

  return (
    <ModeContext.Provider value={{ mode, setMode, openContact }}>
      {children}
      <dialog
        ref={dialog}
        aria-label="Contact"
        onClick={(event) => {
          // A click on the dimmed backdrop (the dialog itself, outside the panel) closes it.
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto w-[min(100%-24px,1100px)] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-black/40 backdrop:backdrop-blur-sm"
      >
        <div data-lenis-prevent className="relative max-h-[90svh] overflow-y-auto rounded-[20px] bg-background px-6 pb-2 shadow-[0_30px_80px_rgba(0,0,0,0.35)] sm:px-10">
          <form method="dialog">
            <button
              aria-label="Close"
              className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full bg-subtle text-[18px] transition hover:bg-line"
            >
              ×
            </button>
          </form>
          {contact}
        </div>
      </dialog>
    </ModeContext.Provider>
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
  return (
    <a href={mode === "laptop" ? "#desktop" : "#work"} className={className}>
      {children}
    </a>
  );
}
