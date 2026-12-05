"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dot = dotRef.current!, ring = ringRef.current!, label = labelRef.current!;
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
    const dx = gsap.quickTo(dot, "x", { duration: 0.08, ease: "power3" });
    const dy = gsap.quickTo(dot, "y", { duration: 0.08, ease: "power3" });
    const rx = gsap.quickTo(ring, "x", { duration: 0.42, ease: "power3" });
    const ry = gsap.quickTo(ring, "y", { duration: 0.42, ease: "power3" });
    const move = (e: PointerEvent) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); };
    const over = (e: Event) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("a,button,[data-cursor]");
      const text = t?.dataset.cursor;
      gsap.to(ring, { scale: text ? 2.6 : t ? 1.8 : 1, backgroundColor: text ? "rgba(198,93,116,.92)" : "rgba(198,93,116,.08)", duration: 0.35, ease: "power3.out" });
      gsap.to(dot, { scale: text ? 0.4 : 1, duration: 0.3 });
      label.textContent = text ?? "";
      gsap.to(label, { opacity: text ? 1 : 0, duration: 0.2 });
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over);
    document.documentElement.classList.add("has-cursor");
    return () => { window.removeEventListener("pointermove", move); document.removeEventListener("pointerover", over); document.documentElement.classList.remove("has-cursor"); };
  }, []);

  return (
    <>
      <div ref={ringRef} aria-hidden style={{ position: "fixed", top: 0, left: 0, width: 38, height: 38, borderRadius: "50%", border: "1.5px solid rgba(198,93,116,.75)", zIndex: 9998, pointerEvents: "none", display: "grid", placeItems: "center" }}>
        <span ref={labelRef} style={{ fontSize: 7.5, letterSpacing: ".08em", fontWeight: 700, color: "#fff", opacity: 0, textTransform: "uppercase", textAlign: "center", maxWidth: 30, lineHeight: 1.2 }} />
      </div>
      <div ref={dotRef} aria-hidden style={{ position: "fixed", top: 0, left: 0, width: 7, height: 7, borderRadius: "50%", background: "var(--rose)", zIndex: 9999, pointerEvents: "none" }} />
    </>
  );
}
