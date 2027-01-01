// The field of stars behind the page, drawn on a canvas once the page has
// hydrated. Until then, and without JavaScript, the plain background shows.
//
// The stars twinkle and drift slowly up, and the nearer ones move further as
// the page scrolls. Under reduced motion the field is drawn still, and again
// only when the page scrolls or resizes.

import { useEffect, useRef } from "react";
import { onMotionPreferenceChange, prefersReducedMotion } from "./motion.ts";

/**
 * The stars' blackbody colors by spectral class, from Mitchell Charity's "What
 * color are the stars?". A random number above `from` picks a class, so most
 * stars are warm.
 */
const spectralClasses = [
  { from: 0, rgb: "255, 204, 111" }, // M
  { from: 0.3, rgb: "255, 210, 161" }, // K
  { from: 0.55, rgb: "255, 244, 234" }, // G
  { from: 0.72, rgb: "248, 247, 255" }, // F
  { from: 0.85, rgb: "202, 215, 255" }, // A
  { from: 0.95, rgb: "170, 191, 255" }, // B
] as const;

/** Stars per 9,000 square pixels of viewport. */
const density = 1.3;
const maxStars = 400;

/**
 * The share of its due stars that a field may fall to, as a resize adds room,
 * before it is dealt anew. Below it, the thinning shows.
 */
const minShare = 0.8;

interface Star {
  x: number;
  y: number;
  radius: number;
  /** From 0, far, to 1, near: near stars are larger, brighter and move more. */
  depth: number;
  alpha: number;
  /** Where the star is in its twinkle, in radians. */
  phase: number;
  /** How far the phase moves in a frame. */
  speed: number;
  rgb: string;
}

function starCount(width: number, height: number): number {
  return Math.min(maxStars, Math.floor(((width * height) / 9000) * density));
}

function randomColor(): string {
  const pick = Math.random();
  let rgb: string = spectralClasses[0].rgb;
  for (const spectralClass of spectralClasses) {
    if (pick > spectralClass.from) rgb = spectralClass.rgb;
  }
  return rgb;
}

function makeStars(width: number, height: number): Star[] {
  return Array.from({ length: starCount(width, height) }, () => {
    const depth = Math.random() ** 2.2;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.35 + depth * 1.5,
      depth,
      alpha: 0.25 + depth * 0.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.004 + Math.random() * 0.012,
      rgb: randomColor(),
    };
  });
}

/** Renders the canvas, which the stylesheet fixes behind everything else. */
export function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return undefined;

    let isStill = prefersReducedMotion();
    let stars: Star[] = [];
    let width = 0;
    let height = 0;
    let ratio = 0;
    let frame = 0;

    /**
     * Fits the canvas to the box that the stylesheet gives it, and the stars to
     * the canvas. Returns whether anything changed.
     */
    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const newRatio = Math.min(window.devicePixelRatio || 1, 2);
      if (box.width === width && box.height === height && newRatio === ratio)
        return false;
      if (
        box.width !== width ||
        stars.length < starCount(box.width, box.height) * minShare
      ) {
        stars = makeStars(box.width, box.height);
      } else if (box.height !== height && height > 0) {
        // A mobile URL bar changes only the height, and too often to deal anew.
        for (const star of stars) star.y *= box.height / height;
      }
      width = box.width;
      height = box.height;
      ratio = newRatio;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      return true;
    };

    const fillCircle = (x: number, y: number, radius: number) => {
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const { scrollY } = window;
      for (const star of stars) {
        if (!isStill) {
          star.phase += star.speed;
          star.y -= 0.02 + star.depth * 0.06;
          if (star.y < -4) star.y = height + 4;
        }
        const alpha = isStill
          ? star.alpha
          : star.alpha + Math.sin(star.phase) * 0.18;
        // The remainder of a negative number is negative, hence the second one.
        const scrolled = star.y - scrollY * star.depth * 0.25;
        const y = ((scrolled % height) + height) % height;
        context.fillStyle = `rgb(${star.rgb})`;
        context.globalAlpha = Math.max(0, Math.min(1, alpha));
        fillCircle(star.x, y, star.radius);
        if (star.depth > 0.8) {
          // A faint halo.
          context.globalAlpha = alpha * 0.18;
          fillCircle(star.x, y, star.radius * 3.2);
        }
      }
      context.globalAlpha = 1;
    };

    /** Draws a frame and, unless motion is reduced, keeps drawing. */
    const run = () => {
      draw();
      frame = isStill ? 0 : requestAnimationFrame(run);
    };

    const onResize = () => {
      if (resize() && isStill) draw();
    };
    const onScroll = () => {
      // Many scroll events can come before one frame.
      if (isStill && !frame) frame = requestAnimationFrame(run);
    };
    const onMotionChange = () => {
      isStill = prefersReducedMotion();
      cancelAnimationFrame(frame);
      run();
    };

    resize();
    run();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    const unsubscribe = onMotionPreferenceChange(onMotionChange);
    return () => {
      cancelAnimationFrame(frame);
      unsubscribe();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return <canvas ref={ref} className="starfield" aria-hidden="true" />;
}
