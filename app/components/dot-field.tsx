"use client";

import { useEffect, useRef } from "react";

/**
 * Ambient dot field behind the ask bar. Canvas 2D on purpose: dasdk's notes found that
 * thousands of DOM/SVG nodes hit a performance ceiling (its WebGL version is the default
 * there), so anything beyond a few dozen particles here is drawn imperatively in a rAF loop,
 * never through React state. Colors come from the theme's `--graphics-*` vars and are
 * re-read when the `.dark` class flips. `active` agitates the field while a query runs.
 * With `prefers-reduced-motion`, one static frame is drawn and the loop never starts.
 */
export function DotField({ active, className }: { active: boolean; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let colors: string[] = [];
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      colors = [1, 2, 3, 4].map((i) => cs.getPropertyValue(`--graphics-${i}`).trim() || "#888");
    };
    readColors();
    const mo = new MutationObserver(readColors);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const GAP = 18;
    let w = 0, h = 0, dpr = 1;
    const mouse = { x: -9999, y: -9999 };
    let energy = 0;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -9999;
    };
    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", onLeave);

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      energy += ((activeRef.current ? 1 : 0) - energy) * 0.04;
      const amp = 2 + energy * 9;
      const speed = 0.0008 + energy * 0.0028;
      for (let y = GAP / 2, row = 0; y < h; y += GAP, row++) {
        for (let x = GAP / 2, col = 0; x < w; x += GAP, col++) {
          const wave = Math.sin(x * 0.018 + t * speed) + Math.cos(y * 0.03 - t * speed * 1.3);
          let dx = 0, dy = wave * amp;
          const mx = x - mouse.x, my = y - mouse.y;
          const d2 = mx * mx + my * my;
          if (d2 < 9000) {
            const f = (1 - d2 / 9000) * 14;
            const d = Math.sqrt(d2) || 1;
            dx += (mx / d) * f;
            dy += (my / d) * f;
          }
          // Fade toward the edges so it reads as texture, not content.
          const ex = Math.min(x, w - x) / (w * 0.25);
          const ey = Math.min(y, h - y) / (h * 0.5);
          const fade = Math.max(0, Math.min(1, ex) * Math.min(1, ey));
          ctx.globalAlpha = fade * (0.18 + energy * 0.35 + (wave + 2) * 0.06);
          ctx.fillStyle = colors[(row + col) % 4];
          ctx.beginPath();
          ctx.arc(x + dx, y + dy, 1.2 + energy * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    if (reduced) {
      draw(0);
    } else {
      const loop = (t: number) => {
        draw(t);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}
