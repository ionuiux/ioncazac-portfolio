"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import eyes from "@/content/portrait-eyes.json";
import { profile } from "@/content/profile";

// Ion's photo on the homepage. With a mouse over it, the eyes blink once and
// then follow the cursor; when it leaves, they drift back. On touch screens a
// tap makes it blink and look around.
//   - Blink: two extra frames (half-closed, closed) flick in, see .portrait in globals.css.
//   - Tracking: each iris is its own small image, slid around inside the eye
//     opening (clipped to the eye's outline) over the white of the eye. Looking
//     down, the upper lids come down with the eyes, in small steps. At rest the
//     layers line up exactly with the photo, so nothing looks different.
// Everything comes from scripts/portrait-frames.py; visitors who prefer less
// motion see the plain photo. The eye layers stay hidden until
// the photo itself has loaded, so they never show on an empty circle.
export function Portrait({ className = "size-28 sm:size-40 lg:size-64" }: { className?: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const [photoReady, setPhotoReady] = useState(false);
  const irises = useRef<(SVGImageElement | null)[]>([]);
  const lids = useRef<(SVGImageElement | null)[][]>([]);
  const id = useId();

  // A photo that loaded before React took over never fires onLoad, so check it once.
  useEffect(() => {
    if (photo.current?.complete && photo.current.naturalWidth) setPhotoReady(true);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Gaze offset in photo pixels, eased towards where the cursor is.
    const target = { x: 0, y: 0 };
    const gaze = { x: 0, y: 0 };
    let frame = 0;
    let lidStep = 0;

    const step = () => {
      gaze.x += (target.x - gaze.x) * 0.3;
      gaze.y += (target.y - gaze.y) * 0.3;
      const settled = Math.abs(target.x - gaze.x) < 0.02 && Math.abs(target.y - gaze.y) < 0.02;
      if (settled) Object.assign(gaze, target);
      for (const iris of irises.current) {
        iris?.setAttribute("transform", `translate(${gaze.x.toFixed(2)} ${gaze.y.toFixed(2)})`);
      }
      // The upper lid follows the eye down, a little less than the iris moves.
      const drop = Math.max(0, gaze.y) * 0.9;
      const nextStep = Math.round(Math.min(drop, eyes.lidStep * 4) / eyes.lidStep);
      if (nextStep !== lidStep) {
        lidStep = nextStep;
        for (const eyeLids of lids.current) {
          eyeLids.forEach((lid, i) => lid?.setAttribute("visibility", i + 1 === lidStep ? "visible" : "hidden"));
        }
      }
      frame = settled ? 0 : requestAnimationFrame(step);
    };
    const run = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };

    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      const scale = rect.width / eyes.size;
      // Measured from the point between the two eyes: sideways and up/down
      // each follow the cursor on their own, easing out towards the photo's
      // edges, so the eyes look all the way left, right, up and down.
      const midX = (eyes.eyes[0].center.x + eyes.eyes[1].center.x) / 2;
      const midY = (eyes.eyes[0].center.y + eyes.eyes[1].center.y) / 2;
      const x = Math.tanh((event.clientX - (rect.left + midX * scale)) / (rect.width * 0.22));
      const y = Math.tanh((event.clientY - (rect.top + midY * scale)) / (rect.width * 0.2));
      target.x = x * eyes.range.x;
      target.y = y * (y > 0 ? eyes.range.down : eyes.range.up);
      run();
    };
    const rest = () => {
      target.x = 0;
      target.y = 0;
      run();
    };

    // Touch screens (no mouse to follow): a tap on the photo, after a short
    // pause (300ms), makes it blink once and then look around: left, right,
    // up, down, and back to the middle.
    let timers: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, then: () => void) => timers.push(setTimeout(then, ms));
    const lookAround = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      timers.forEach(clearTimeout);
      timers = [];
      later(300, () => {
        // Restart the blink even if the last one just played.
        el.classList.remove("portrait-tap");
        void el.offsetWidth;
        el.classList.add("portrait-tap");
      });
      later(500, () => el.classList.remove("portrait-tap"));
      const look = (x: number, y: number) => () => {
        target.x = x * eyes.range.x;
        target.y = y * (y > 0 ? eyes.range.down : eyes.range.up);
        run();
      };
      [
        [-1, 0],
        [1, 0],
        [0.3, -1],
        [-0.3, 1],
        [0, 0],
      ].forEach(([x, y], i) => later(560 + i * 380, look(x, y)));
    };

    el.addEventListener("pointermove", follow);
    el.addEventListener("pointerleave", rest);
    el.addEventListener("pointerup", lookAround);
    return () => {
      el.removeEventListener("pointermove", follow);
      el.removeEventListener("pointerleave", rest);
      el.removeEventListener("pointerup", lookAround);
      timers.forEach(clearTimeout);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <span ref={box} className={`portrait relative block shrink-0 ${className}`}>
      <Image
        src="/ion.jpg"
        alt={`Portrait of ${profile.name}`}
        width={512}
        height={512}
        priority
        ref={photo}
        onLoad={() => setPhotoReady(true)}
        className="size-full rounded-full object-cover"
      />
      <svg
        viewBox={`0 0 ${eyes.size} ${eyes.size}`}
        aria-hidden
        className={`pointer-events-none absolute inset-0 size-full ${photoReady ? "" : "invisible"}`}
      >
        <defs>
          {eyes.eyes.map((eye, i) => (
            <clipPath key={i} id={`${id}-eye-${i}`}>
              <path d={eye.outline} />
            </clipPath>
          ))}
        </defs>
        {eyes.eyes.map((eye, i) => (
          <g key={i} clipPath={`url(#${id}-eye-${i})`}>
            <image href={eye.white.src} x={eye.white.x} y={eye.white.y} width={eye.white.width} height={eye.white.height} />
            <image
              ref={(node) => {
                irises.current[i] = node;
              }}
              href={eye.iris.src}
              x={eye.iris.x}
              y={eye.iris.y}
              width={eye.iris.width}
              height={eye.iris.height}
            />
          </g>
        ))}
        {eyes.eyes.map((eye, i) =>
          eye.lids.srcs.map((src, step) => (
            <image
              key={src}
              ref={(node) => {
                (lids.current[i] ??= [])[step] = node;
              }}
              href={src}
              x={eye.lids.x}
              y={eye.lids.y}
              width={eye.lids.width}
              height={eye.lids.height}
              visibility="hidden"
            />
          )),
        )}
      </svg>
      {["half", "closed"].map((frame) => (
        <Image
          key={frame}
          src={`/portrait/blink-${frame}.jpg`}
          alt=""
          aria-hidden
          width={512}
          height={512}
          loading="eager"
          className={`portrait-frame portrait-${frame} absolute inset-0 size-full rounded-full object-cover`}
        />
      ))}
    </span>
  );
}
