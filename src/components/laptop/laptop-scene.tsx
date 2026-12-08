"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/lib/motion";
import { clamp01, easeInOut, useScrollProgress } from "@/components/story/use-scroll-progress";
import { Desktop, type DesktopStudy } from "./desktop";
import { PhoneHome } from "./phone-home";
import { ClaudeSticker, CodexSticker, FigmaSticker } from "./stickers";

// The laptop under the homepage intro. Scrolling opens its lid (scrubbed: it
// only moves while the page does), then the screen grows until it fills the
// window, and the desktop on it comes to life: Finder windows for the case
// studies and design shots, Safari, Preview and the CV. Built from plain
// elements in CSS 3D, no 3D library: a base lying flat and a lid hinged to its
// back edge, both turned by the scroll position.
//
// Sizes below are in "laptop units": the laptop is drawn 1000 units wide and
// scaled to the window.
const W = 1000;
const LID = 640; // lid height
const DEPTH = 660; // base depth, from the hinge to the front edge
const BEZEL = 14;
const SCREEN_W = W - 2 * BEZEL;
const SCREEN_H = LID - 2 * BEZEL;
// The picture on the screen is the real desktop, laid out 1440 wide and shrunk to fit.
const CANVAS_W = 1440;
const CANVAS_H = (CANVAS_W * SCREEN_H) / SCREEN_W;

// The scroll, from 0 to 1: the lid opens, then the screen grows, then the
// desktop takes over. The page ends there, so the desktop stays put.
const OPENED = 0.45;
const FILLED = 0.86;
const LIVE = 0.94;

// Phones get an iPhone instead (shown below 640px wide): it stands up from
// lying tilted back, then grows until its screen fills the window.
const PHONE_W = 390;
const PHONE_H = 844;
const PHONE_BEZEL = 12;
const PHONE_SCREEN_W = PHONE_W - 2 * PHONE_BEZEL;
const PHONE_SCREEN_H = PHONE_H - 2 * PHONE_BEZEL;
const PHONE_CANVAS_H = (PHONE_W * PHONE_SCREEN_H) / PHONE_SCREEN_W;

// Looking down at the closed laptop from 52° above, down to 14° when it's open.
const TILT_CLOSED = 52;
const TILT_OPEN = 14;

export function LaptopScene({ studies }: { studies: DesktopStudy[] }) {
  const reduced = useReducedMotion();
  return reduced ? <StillDesktop studies={studies} /> : <Scene studies={studies} />;
}

function Scene({ studies }: { studies: DesktopStudy[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const zoom = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLDivElement>(null);
  const lid = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const size = useRef({ w: 1, h: 1 });
  const last = useRef(0);

  const draw = (progress: number) => {
    last.current = progress;
    const { w, h } = size.current;
    const open = easeInOut(clamp01(progress / OPENED));
    const grow = easeInOut(clamp01((progress - OPENED) / (FILLED - OPENED)));
    const swap = clamp01((progress - FILLED) / (LIVE - FILLED));

    const tilt = TILT_CLOSED + (TILT_OPEN - TILT_CLOSED) * open;
    const baseAngle = 90 - tilt;
    // The lid's angle from facing the viewer: lying on the base when closed,
    // and facing the viewer exactly when open, so the screen is flat on the page.
    const lidAngle = baseAngle - 180 + (90 + TILT_OPEN) * open;

    // Fit the open laptop in the window (its front edge comes closer, so it
    // looks about 25% wider than it is), then grow until the screen covers it.
    const fit = Math.min((h * 0.82) / (LID + DEPTH * 0.45), (w * 0.84) / (W * 1.25));
    const cover = Math.max(w / SCREEN_W, h / SCREEN_H) * 1.003;
    const scale = fit + (cover - fit) * grow;
    // Keep the laptop centred while it opens (closed, it lies below the
    // hinge; open, it stands above it), then bring the screen's middle to the
    // middle of the window.
    const middle = 270 - 450 * open;
    const lift = -fit * middle + (cover * (LID / 2) + fit * middle) * grow;

    if (zoom.current) zoom.current.style.transform = `translateY(${lift}px) scale(${scale})`;
    if (base.current) base.current.style.transform = `rotateX(${baseAngle}deg)`;
    if (lid.current) lid.current.style.transform = `rotateX(${lidAngle}deg) translateZ(-2px)`;
    if (base.current) base.current.style.opacity = String(1 - grow);

    // The iPhone: stands up while the laptop would open, then grows the same way.
    const phoneFit = Math.min((h * 0.8) / PHONE_H, (w * 0.78) / PHONE_W);
    const phoneCover = Math.max(w / PHONE_SCREEN_W, h / PHONE_SCREEN_H) * 1.003;
    const phoneScale = phoneFit + (phoneCover - phoneFit) * grow;
    if (phone.current)
      phone.current.style.transform = `scale(${phoneScale}) rotateX(${58 * (1 - open)}deg) rotateZ(${-9 * (1 - open)}deg) translateY(${120 * (1 - open)}px)`;
    if (screen.current) {
      screen.current.style.opacity = String(swap);
      screen.current.style.visibility = swap > 0 ? "visible" : "hidden";
    }
    setLive(progress >= LIVE);
    // Laptops: once the screen has filled the window, the site's top bar
    // fades away so the desktop has the whole window (see .site-bar in
    // globals.css); it comes back on the way up. A hidden scene (list view)
    // never counts.
    setImmersive(Boolean(stage.current?.offsetHeight) && progress >= FILLED - 0.03);
  };

  const section = useScrollProgress<HTMLElement>(draw, 0.6, 1);

  useEffect(() => () => setImmersive(false), []);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => {
      size.current = { w: node.clientWidth, h: node.clientHeight };
      draw(last.current);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} aria-label="Case studies and design shots" className="pointer-events-none relative -mx-[var(--side)] -mt-[min(20svh,170px)] h-[300svh]">
      {/* "Work" and "Explore case studies" land here, at the end of the page, with the desktop ready to use. */}
      <span id="desktop" aria-hidden className="absolute bottom-[calc(100dvh-56px)]" />
      {/* The section starts a little under the intro's buttons, so the closed
          laptop sits close to them; the stage lets clicks through to them
          until the desktop is there. */}
      {/* dvh: on phones the visible height changes as the browser's toolbar
          shrinks, and the screen should always reach the bottom. */}
      <div ref={stage} className="pointer-events-none sticky top-14 h-[calc(100dvh-3.5rem)] overflow-hidden sm:top-0 sm:h-dvh">
        <div aria-hidden className="absolute inset-0">
          <div
            ref={zoom}
            className="absolute top-1/2 left-1/2 hidden size-0 will-change-transform sm:block [perspective-origin:0_-250px] [perspective:3000px] [transform-style:preserve-3d]"
          >
            <Base ref={base} />
            <Lid ref={lid} studies={studies} />
          </div>
          <div className="absolute top-1/2 left-1/2 size-0 [perspective:1800px] sm:hidden">
            <div ref={phone} className="absolute will-change-transform [transform-style:preserve-3d]" style={{ width: PHONE_W, height: PHONE_H, left: -PHONE_W / 2, top: -PHONE_H / 2 }}>
              <Phone studies={studies} />
            </div>
          </div>
        </div>
        {/* The desktop itself, over the grown screen, once it fills the window. */}
        <div ref={screen} className="pointer-events-auto invisible absolute inset-0 opacity-0">
          <div className="hidden size-full sm:block">
            <Desktop studies={studies} live={live} main />
          </div>
          <div className="size-full sm:hidden">
            <PhoneHome studies={studies} live={live} main />
          </div>
        </div>
      </div>
    </section>
  );
}

// The base: aluminium deck with speaker grilles, a keyboard and a trackpad,
// hinged at its back edge (the top of this element) and lying towards the
// viewer, with a thin front edge.
function Base({ ref }: { ref: React.Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      style={{ width: W, height: DEPTH, left: -W / 2, top: 0 } as CSSProperties}
      className="absolute origin-top [transform-style:preserve-3d]"
    >
      <div className="absolute inset-0 rounded-b-[26px] rounded-t-[6px] bg-[linear-gradient(180deg,#d9dbde,#c9ccd0_60%,#bfc2c6)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.5)]">
        {/* Speaker grilles */}
        <div className="absolute top-[34px] left-[30px] h-[300px] w-[78px] bg-[radial-gradient(circle,#8d9096_1.2px,transparent_1.6px)] [background-size:7px_7px] opacity-70" />
        <div className="absolute top-[34px] right-[30px] h-[300px] w-[78px] bg-[radial-gradient(circle,#8d9096_1.2px,transparent_1.6px)] [background-size:7px_7px] opacity-70" />
        <Keyboard />
        {/* Trackpad */}
        <div className="absolute top-[380px] left-1/2 h-[250px] w-[420px] -translate-x-1/2 rounded-[16px] bg-[linear-gradient(180deg,#cfd2d6,#c3c6cb)] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.6)]" />
      </div>
      {/* Front edge */}
      <div className="absolute inset-x-[10px] bottom-0 h-[14px] origin-bottom rounded-b-[10px] bg-[linear-gradient(180deg,#b3b6bb,#9a9da3)] [transform:rotateX(-90deg)]" />
    </div>
  );
}

const ROWS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.6],
  [1.6, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1.85, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75],
  [2.35, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.35],
  [1, 1, 1, 1.25, 5.4, 1.25, 1, 1, 1, 1],
];

function Keyboard() {
  return (
    <div className="absolute top-[26px] left-1/2 flex h-[318px] w-[740px] -translate-x-1/2 flex-col gap-[7px] rounded-[8px] bg-[#9fa3a9]/40 p-[8px]">
      {ROWS.map((row, r) => (
        <div key={r} className={`flex gap-[7px] ${r === 0 ? "flex-[0.6]" : "flex-1"}`}>
          {row.map((grow, k) => (
            <span key={k} style={{ flexGrow: grow }} className="basis-0 rounded-[6px] bg-[linear-gradient(180deg,#26272b,#1a1b1e)] shadow-[0_1px_0_rgba(255,255,255,0.25)]" />
          ))}
        </div>
      ))}
    </div>
  );
}

// The lid: the screen on the front, stickers on the back, hinged at its
// bottom edge.
function Lid({ ref, studies }: { ref: React.Ref<HTMLDivElement>; studies: DesktopStudy[] }) {
  return (
    <div
      ref={ref}
      style={{ width: W, height: LID, left: -W / 2, top: -LID } as CSSProperties}
      className="absolute origin-bottom [transform-style:preserve-3d]"
    >
      {/* Screen side */}
      <div className="absolute inset-0 overflow-hidden rounded-[24px] bg-[#0b0b0c] shadow-[inset_0_0_0_2px_#3a3b3e] [backface-visibility:hidden]">
        <div
          style={{ inset: BEZEL }}
          className="absolute overflow-hidden rounded-[10px] bg-[#1b2f5c]"
        >
          <div style={{ width: CANVAS_W, height: CANVAS_H, transform: `scale(${SCREEN_W / CANVAS_W})` }} className="origin-top-left">
            <Desktop studies={studies} live={false} />
          </div>
        </div>
        <span className="absolute top-0 left-1/2 h-[22px] w-[130px] -translate-x-1/2 rounded-b-[10px] bg-[#0b0b0c]" />
      </div>
      {/* Back, with the stickers */}
      <div className="absolute inset-0 rounded-[24px] bg-[linear-gradient(160deg,#e9eaec,#d5d7da_45%,#c8cbcf)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.6)] [backface-visibility:hidden] [transform:rotateX(180deg)]">
        <span className="absolute top-[90px] left-[120px] rotate-[-11deg]">
          <ClaudeSticker size={170} />
        </span>
        <span className="absolute top-[70px] right-[150px] rotate-[8deg]">
          <CodexSticker size={150} />
        </span>
        <span className="absolute right-[330px] bottom-[70px] rotate-[-6deg]">
          <FigmaSticker size={190} />
        </span>
      </div>
    </div>
  );
}

// The iPhone: a dark frame, the Dynamic Island, and the home screen inside.
function Phone({ studies }: { studies: DesktopStudy[] }) {
  return (
    <div style={{ padding: PHONE_BEZEL }} className="size-full rounded-[64px] bg-[#1b1b1d] shadow-[inset_0_0_0_2px_#4a4b4f,0_30px_60px_-20px_rgba(17,17,50,0.45)]">
      <div className="relative size-full overflow-hidden rounded-[52px] bg-[#2c2db5]">
        <div style={{ width: PHONE_W, height: PHONE_CANVAS_H, transform: `scale(${PHONE_SCREEN_W / PHONE_W})` }} className="origin-top-left">
          <PhoneHome studies={studies} live={false} />
        </div>
        <span className="absolute top-[11px] left-1/2 h-[32px] w-[112px] -translate-x-1/2 rounded-full bg-black" />
      </div>
    </div>
  );
}

// For visitors who ask for less motion (Reduce Motion on iPhone and Mac): no
// laptop or iPhone turning, just where the animation ends. The desktop (or
// the iPhone home screen) fills the window under the top bar, and the page
// ends there, as in the animated view.
function StillDesktop({ studies }: { studies: DesktopStudy[] }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const check = () => {
      const node = box.current;
      setImmersive(Boolean(node?.offsetHeight) && node!.getBoundingClientRect().top <= 1);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      window.removeEventListener("scroll", check);
      setImmersive(false);
    };
  }, []);
  return (
    <section aria-label="Case studies and design shots" className="relative -mx-[var(--side)] mt-6">
      <span id="desktop" className="absolute top-0 scroll-mt-14 sm:scroll-mt-0" />
      <div ref={box} className="h-[calc(100dvh-3.5rem)] overflow-hidden sm:h-dvh">
        <div className="hidden size-full sm:block">
          <Desktop studies={studies} live main />
        </div>
        <div className="size-full sm:hidden">
          <PhoneHome studies={studies} live main />
        </div>
      </div>
    </section>
  );
}

// Marks the page while the desktop fills the window (laptops), so the site's
// top bar can fade out. Only touches the page when the state changes.
function setImmersive(on: boolean) {
  const root = document.documentElement;
  if (root.hasAttribute("data-immersive") !== on) root.toggleAttribute("data-immersive", on);
}
