"use client";
import { useEffect, useRef } from "react";

type P = { x: number; y: number; s: number; vy: number; vx: number; rot: number; vr: number; alpha: number; hue: number; phase: number };

function heartPath(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.32);
  ctx.bezierCurveTo(0, s * 0.1, -s * 0.5, -s * 0.05, -s * 0.5, s * 0.18);
  ctx.bezierCurveTo(-s * 0.5, s * 0.42, 0, s * 0.62, 0, s * 0.82);
  ctx.bezierCurveTo(0, s * 0.62, s * 0.5, s * 0.42, s * 0.5, s * 0.18);
  ctx.bezierCurveTo(s * 0.5, -s * 0.05, 0, s * 0.1, 0, s * 0.32);
  ctx.closePath();
}

export default function HeartCanvas({ density = 1 }: { density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, raf = 0, running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mouse = { x: -9999, y: -9999 };
    let particles: P[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(70, Math.max(22, (w * h) / 26000)) * density);
      particles = Array.from({ length: count }, () => spawn(true));
    };
    const spawn = (anywhere = false): P => ({
      x: Math.random() * w, y: anywhere ? Math.random() * h : h + 30,
      s: 7 + Math.random() * 16, vy: -(0.18 + Math.random() * 0.55), vx: (Math.random() - 0.5) * 0.25,
      rot: (Math.random() - 0.5) * 0.7, vr: (Math.random() - 0.5) * 0.008,
      alpha: 0.14 + Math.random() * 0.38, hue: Math.random(), phase: Math.random() * Math.PI * 2,
    });

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    };
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999; };
    const parent = canvas.parentElement;
    parent?.addEventListener("pointermove", onMove);
    parent?.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; }, { threshold: 0 });
    io.observe(canvas);

    let t = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!running) return;
      t += 0.016;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        // mouse repulsion — hearts shyly drift away, then float home
        const dx = p.x - mouse.x, dy = p.y - mouse.y, dist = Math.hypot(dx, dy);
        if (dist < 110 && dist > 0.01) { const f = (110 - dist) / 110 * 1.6; p.x += (dx / dist) * f; p.y += (dy / dist) * f; }
        p.x += p.vx + Math.sin(t * 1.4 + p.phase) * 0.28;
        p.y += p.vy; p.rot += p.vr;
        if (p.y < -34 || p.x < -40 || p.x > w + 40) particles[i] = spawn();
        const pulse = 1 + Math.sin(t * 2.2 + p.phase) * 0.12;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(pulse, pulse);
        ctx.globalAlpha = p.alpha * (0.75 + Math.sin(t * 1.8 + p.phase) * 0.25);
        ctx.fillStyle = p.hue > 0.72 ? "#d9a05b" : p.hue > 0.35 ? "#c65d74" : "#e88ca0";
        heartPath(ctx, p.s); ctx.fill();
        ctx.restore();
      }
    };
    resize(); tick();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", resize); parent?.removeEventListener("pointermove", onMove); parent?.removeEventListener("pointerleave", onLeave); };
  }, [density]);

  return <canvas ref={ref} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 1 }} />;
}
