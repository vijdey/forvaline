"use client";
import gsap from "gsap";

const COLORS = ["#c65d74", "#e88ca0", "#d9a05b", "#7e3448", "#f3c6b3"];

/** GSAP heart-burst: gravity, drag, rotation and fade — fired from a point. */
export function burstHearts(x: number, y: number, count = 22) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.textContent = i % 4 === 0 ? "✦" : i % 3 ? "♥" : "♡";
    el.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:9997;pointer-events:none;color:${COLORS[i % COLORS.length]};font-size:${12 + Math.random() * 16}px;line-height:1;will-change:transform,opacity`;
    document.body.appendChild(el);
    const angle = Math.random() * Math.PI * 2;
    const velocity = 90 + Math.random() * 240;
    const state = { x: 0, y: 0 };
    gsap.timeline({ onComplete: () => el.remove() })
      .to(state, {
        x: Math.cos(angle) * velocity, y: Math.sin(angle) * velocity - 90,
        duration: 0.55 + Math.random() * 0.3, ease: "power3.out",
        onUpdate: () => gsap.set(el, { x: state.x, y: state.y, rotation: state.x * 0.6, scale: 0.6 + Math.random() * 0.5 }),
      })
      .to(state, {
        x: state.x + (Math.random() - 0.5) * 70, y: state.y + 190 + Math.random() * 120,
        duration: 0.85, ease: "power1.in",
        onUpdate: () => gsap.set(el, { x: state.x, y: state.y, rotation: state.x * 0.9 }),
      }, "<0.05")
      .to(el, { opacity: 0, scale: 0.4, duration: 0.45, ease: "power1.out" }, "-=0.45");
  }
}

/** Continuous emitter used by the finale — hearts rain upward for a few seconds. */
export function heartShower(durationMs = 2200) {
  const start = performance.now();
  const emit = () => {
    burstHearts(window.innerWidth * (0.15 + Math.random() * 0.7), window.innerHeight * (0.55 + Math.random() * 0.3), 7);
    if (performance.now() - start < durationMs) gsap.delayedCall(0.18, emit);
  };
  emit();
}
