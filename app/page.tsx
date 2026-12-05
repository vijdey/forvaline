"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import HeartCanvas from "@/components/HeartCanvas";
import Cursor from "@/components/Cursor";
import { burstHearts, heartShower } from "@/components/Hearts";
import { LoveWall } from "@/components/LoveWall";

gsap.registerPlugin(ScrollTrigger);

const TIMELINE = [
  { year: "Year One", title: "Where it all began", text: "Nervous hellos, endless conversations, and that feeling I never wanted to end. You walked in as a stranger and quietly became my favorite thought." },
  { year: "Year Two", title: "You became my home", text: "Inside jokes nobody else understands, late-night talks, small celebrations. Somewhere between the laughter and the silence, you became my peace." },
  { year: "Year Three", title: "Through every season", text: "Good days, hard days, growing-up days — we chose each other through all of it. That's when I knew: this isn't just love, this is partnership." },
  { year: "Year Four", title: "Stronger than ever", text: "Four years of choosing you, learning you, laughing with you. Every version of you I've met, I've loved — and I can't wait to meet every version still to come." },
  { year: "Forever", title: "And this is just the beginning", text: "4+ years down, a lifetime to go. If I had to do it all over again, I'd find you sooner — so I could love you longer." },
];

const REASONS = [
  { n: "01", tag: "your heart", title: "You care, so beautifully", text: "Your kindness isn't loud — it's in the small things. The way you check on people, remember details, and love without keeping score." },
  { n: "02", tag: "your laugh", title: "You make everything lighter", text: "Your laugh is my favorite sound in the world. One smile from you can rescue even my worst day — and it has, more times than you know." },
  { n: "03", tag: "your strength", title: "You inspire me daily", text: "Your patience, your courage, the way you keep going — you make me want to be a better man, simply by being exactly who you are." },
  { n: "04", tag: "your soul", title: "You're one of a kind", text: "Gentle and fierce, silly and wise. There's genuinely nobody else like you, Pooja — and somehow, out of everyone, I get to love you." },
  { n: "05", tag: "your presence", title: "You feel like home", text: "Home was never a place. It's your voice on a bad day, your hand in mine, the calm that arrives the second you're near." },
  { n: "06", tag: "just you", title: "You're my favorite person", text: "My best friend, my girlfriend, my Valine, my Pooja. Every title you hold in my life is my favorite one — because you're the one holding it." },
];

const STATS: { display: string; target: number | null; suffix: string; label: string }[] = [
  { display: "4+", target: 4, suffix: "+", label: "Years of us" },
  { display: "1,461+", target: 1461, suffix: "+", label: "Days of choosing you" },
  { display: "35,000+", target: 35000, suffix: "+", label: "Hours I'd relive" },
  { display: "∞", target: null, suffix: "", label: "Reasons to stay" },
];

const PROMISES = [
  "I promise to choose you — on easy days and hard ones.",
  "I promise to listen, even when I don't have the words yet.",
  "I promise to make you laugh when the world feels heavy.",
  "I promise to grow with you, celebrate you, and protect your peace.",
  "I promise that 4 years is only our beginning, never our peak.",
];

function splitChars(el: HTMLElement) {
  const text = el.textContent ?? "";
  el.textContent = "";
  el.setAttribute("aria-label", text);
  for (const ch of text) {
    const s = document.createElement("span");
    s.className = "char";
    s.textContent = ch === " " ? "\u00A0" : ch;
    el.appendChild(s);
  }
  return el.querySelectorAll<HTMLElement>(".char");
}

function splitWords(el: HTMLElement) {
  const words = (el.textContent ?? "").trim().split(/\s+/);
  el.textContent = "";
  words.forEach((w, i) => {
    const s = document.createElement("span");
    s.className = "word";
    s.textContent = w;
    el.appendChild(s);
    if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
  });
  return el.querySelectorAll<HTMLElement>(".word");
}

export default function Home() {
  const rootRef = useRef<HTMLElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    // ---- Lenis smooth scroll wired into GSAP's ticker + ScrollTrigger ----
    let lenis: Lenis | null = null;
    if (!reduced) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true, touchMultiplier: 1.4 });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      var lenisTick = tick;
    }
    const anchorClicks: [HTMLElement, (e: Event) => void][] = [];
    root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
      const handler = (e: Event) => {
        const id = a.getAttribute("href");
        const target = id && id.length > 1 ? document.querySelector(id) : null;
        if (target) { e.preventDefault(); lenis ? lenis.scrollTo(target as HTMLElement, { offset: -10, duration: 1.4 }) : (target as HTMLElement).scrollIntoView({ behavior: "smooth" }); }
      };
      a.addEventListener("click", handler);
      anchorClicks.push([a, handler]);
    });

    const ctx = gsap.context(() => {
      // ---------- PRELOADER: counter + curtain reveal ----------
      const counter = { v: 0 };
      const counterEl = root.querySelector<HTMLElement>("[data-load-count]");
      const preTl = gsap.timeline({ onComplete: () => setLoaded(true) });
      if (reduced) {
        gsap.set("#preloader", { display: "none" });
        preTl.set({}, {}, 0);
      } else {
        preTl
          .to(counter, { v: 100, duration: 1.35, ease: "power2.inOut", onUpdate: () => { if (counterEl) counterEl.textContent = String(Math.round(counter.v)); } })
          .to("[data-load-heart]", { scale: 1.35, duration: 0.28, ease: "power2.out", yoyo: true, repeat: 3 }, 0)
          .to("[data-load-inner]", { yPercent: -18, opacity: 0, duration: 0.45, ease: "power2.in" }, "-=0.15")
          .to("#preloader", { yPercent: -100, duration: 0.85, ease: "power4.inOut" }, "-=0.1")
          .set("#preloader", { display: "none" });
      }

      // ---------- HERO: split-text choreography ----------
      const titleChars: HTMLElement[] = [];
      root.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => titleChars.push(...Array.from(splitChars(el))));
      if (!reduced) {
        gsap.set(titleChars, { yPercent: 115, rotateX: -72, opacity: 0, transformOrigin: "50% 100% -18px" });
        gsap.set("[data-hero-fade]", { y: 26, opacity: 0 });
        gsap.set("[data-hero-chip]", { y: 16, opacity: 0, scale: 0.86 });
        const heroTl = gsap.timeline({ delay: reduced ? 0 : 1.95, defaults: { ease: "power4.out" } });
        heroTl
          .to(titleChars, { yPercent: 0, rotateX: 0, opacity: 1, duration: 1.05, stagger: 0.032 })
          .to("[data-hero-fade]", { y: 0, opacity: 1, duration: 0.85, stagger: 0.11 }, "-=0.55")
          .to("[data-hero-chip]", { y: 0, opacity: 1, scale: 1, duration: 0.55, stagger: 0.07, ease: "back.out(2.2)" }, "-=0.45");
        // hero scroll-out: layers drift at different speeds (scrubbed)
        gsap.to("[data-hero-content]", { y: -110, opacity: 0.18, ease: "none", scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true } });
        gsap.to("[data-orb]", { scale: 1.45, rotate: 40, opacity: 0.35, ease: "none", scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true } });
        gsap.to("[data-hero-canvas-wrap]", { y: 70, ease: "none", scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true } });
      }

      // ---------- Scroll progress bar ----------
      gsap.to("#progress-bar", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

      // ---------- Generic line-mask reveals ----------
      if (!reduced) {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.fromTo(el, { y: 54, opacity: 0, rotateX: 7, transformOrigin: "50% 100%" }, {
            y: 0, opacity: 1, rotateX: 0, duration: 1, ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 86%" }, delay: Number(el.dataset.delay || 0),
          });
        });
        // section heading chars scrub-reveal
        gsap.utils.toArray<HTMLElement>("[data-split-scroll]").forEach((el) => {
          const chars = splitChars(el);
          gsap.fromTo(chars, { yPercent: 110, opacity: 0, rotateX: -60 }, {
            yPercent: 0, opacity: 1, rotateX: 0, duration: 0.7, ease: "power3.out", stagger: 0.02,
            scrollTrigger: { trigger: el, start: "top 86%" },
          });
        });
      }

      // ---------- Stats counters ----------
      root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count);
        if (!target) return;
        const obj = { v: 0 };
        ScrollTrigger.create({
          trigger: el, start: "top 88%", once: true,
          onEnter: () => gsap.to(obj, { v: target, duration: 1.8, ease: "power3.out", onUpdate: () => { el.textContent = Math.round(obj.v).toLocaleString(); } }),
        });
      });
      gsap.from("[data-stat]", { y: 34, opacity: 0, duration: 0.8, stagger: 0.09, ease: "power3.out", scrollTrigger: { trigger: "[data-stats]", start: "top 85%" } });

      // ---------- Marquee (infinite, velocity-reactive) ----------
      const track = root.querySelector<HTMLElement>("[data-marquee]");
      if (track && !reduced) {
        const loop = gsap.to(track, { xPercent: -50, duration: 22, ease: "none", repeat: -1 });
        ScrollTrigger.create({
          onUpdate: (self) => {
            const boost = gsap.utils.clamp(-4, 4, self.getVelocity() / -350);
            gsap.to(loop, { timeScale: 1 + Math.abs(boost) * 1.6, duration: 0.25, overwrite: true });
            gsap.to(loop, { timeScale: 1, duration: 0.9, delay: 0.25, overwrite: false });
          },
        });
      }

      // ---------- Seal: spin-scrub + breathing heart ----------
      if (!reduced) {
        gsap.to("[data-seal]", { rotate: 7, ease: "none", scrollTrigger: { trigger: "[data-seal]", start: "top bottom", end: "bottom top", scrub: 1 } });
        gsap.to("[data-beat]", { scale: 1.22, duration: 0.55, ease: "power2.inOut", yoyo: true, repeat: -1, transformOrigin: "center" });
      }

      // ---------- TIMELINE: line draws with scroll, cards alternate in ----------
      if (!reduced) {
        gsap.fromTo("[data-tl-line]", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-timeline]", start: "top 72%", end: "bottom 55%", scrub: 0.4 } });
        gsap.utils.toArray<HTMLElement>("[data-tl-card]").forEach((card, i) => {
          gsap.fromTo(card, { x: i % 2 ? 64 : -64, opacity: 0, rotateY: i % 2 ? -7 : 7 }, {
            x: 0, opacity: 1, rotateY: 0, duration: 0.95, ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 84%" },
          });
        });
        gsap.utils.toArray<HTMLElement>("[data-tl-dot]").forEach((dot) => {
          gsap.fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.55, ease: "back.out(3)", scrollTrigger: { trigger: dot, start: "top 82%" } });
        });
      }

      // ---------- REASONS: pinned horizontal scroll (desktop) / stagger stack (mobile) ----------
      const mm = gsap.matchMedia();
      mm.add("(min-width: 821px)", () => {
        if (reduced) return;
        const hTrack = root.querySelector<HTMLElement>("[data-h-track]");
        const viewport = root.querySelector<HTMLElement>("[data-h-viewport]");
        if (!hTrack || !viewport) return;
        const getDistance = () => Math.max(0, hTrack.scrollWidth - viewport.clientWidth);
        const tween = gsap.to(hTrack, {
          x: () => -getDistance(), ease: "none",
          scrollTrigger: { trigger: "[data-h-section]", start: "top top", end: () => `+=${getDistance() + window.innerHeight * 0.4}`, scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true },
        });
        gsap.from("[data-h-card]", { y: 70, opacity: 0, rotateZ: 2, duration: 0.7, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: "[data-h-section]", start: "top 70%" } });
        return () => { tween.scrollTrigger?.kill(); };
      });
      mm.add("(max-width: 820px)", () => {
        if (reduced) return;
        gsap.from("[data-h-card]", { y: 56, opacity: 0, duration: 0.8, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: "[data-h-track]", start: "top 82%" } });
      });

      // ---------- 3D TILT cards ----------
      if (finePointer && !reduced) {
        root.querySelectorAll<HTMLElement>(".tilt").forEach((card) => {
          const rx = gsap.quickTo(card, "rotationX", { duration: 0.55, ease: "power3" });
          const ry = gsap.quickTo(card, "rotationY", { duration: 0.55, ease: "power3" });
          const onMove = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            ry(gsap.utils.mapRange(0, r.width, -9, 9, e.clientX - r.left));
            rx(gsap.utils.mapRange(0, r.height, 9, -9, e.clientY - r.top));
          };
          const onLeave = () => { rx(0); ry(0); };
          card.addEventListener("pointermove", onMove);
          card.addEventListener("pointerleave", onLeave);
        });
      }

      // ---------- MAGNETIC buttons ----------
      if (finePointer && !reduced) {
        root.querySelectorAll<HTMLElement>(".magnetic").forEach((btn) => {
          const xTo = gsap.quickTo(btn, "x", { duration: 0.4, ease: "elastic.out(1,0.45)" });
          const yTo = gsap.quickTo(btn, "y", { duration: 0.4, ease: "elastic.out(1,0.45)" });
          btn.addEventListener("pointermove", (e) => {
            const r = btn.getBoundingClientRect();
            xTo((e.clientX - (r.left + r.width / 2)) * 0.38);
            yTo((e.clientY - (r.top + r.height / 2)) * 0.46);
          });
          btn.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
        });
      }

      // ---------- PROMISES stagger ----------
      if (!reduced) {
        gsap.from("[data-promise]", { x: 56, opacity: 0, duration: 0.75, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "[data-promises]", start: "top 80%" } });
      }

      // ---------- LETTER: word-by-word scrub reading + bg heart swell ----------
      const letterBody = root.querySelector<HTMLElement>("[data-letter-words]");
      if (letterBody && !reduced) {
        const words = splitWords(letterBody);
        gsap.set(words, { opacity: 0.14 });
        gsap.to(words, { opacity: 1, stagger: 0.06, ease: "none", scrollTrigger: { trigger: letterBody, start: "top 78%", end: "bottom 45%", scrub: 0.5 } });
        gsap.fromTo("[data-letter-bg]", { scale: 0.72, rotate: -10 }, { scale: 1.12, rotate: 5, ease: "none", scrollTrigger: { trigger: "[data-letter]", start: "top bottom", end: "bottom top", scrub: 1 } });
        gsap.from("[data-letter-reveal]", { y: 46, opacity: 0, duration: 0.95, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: "[data-letter]", start: "top 68%" } });
      }

      // ---------- FINALE: when the last line lands, hearts shower ----------
      ScrollTrigger.create({
        trigger: "[data-finale]", start: "top 72%", once: true,
        onEnter: () => { if (!reduced) heartShower(2400); },
      });

      ScrollTrigger.refresh();
    }, root);

    return () => {
      ctx.revert();
      anchorClicks.forEach(([a, h]) => a.removeEventListener("click", h));
      if (lenis) { if (lenisTick) gsap.ticker.remove(lenisTick); lenis.destroy(); }
    };
  }, []);

  return (
    <main ref={rootRef}>
      <Cursor />
      <div className="grain" aria-hidden />
      <div id="progress-bar" aria-hidden />

      {/* PRELOADER */}
      <div id="preloader" role="status" aria-label="Loading a love letter for Pooja">
        <div data-load-inner style={{ textAlign: "center", padding: 20 }}>
          <div data-load-heart style={{ fontSize: 56, color: "var(--rose2)", lineHeight: 1 }}>♥</div>
          <div className="serif" style={{ fontStyle: "italic", fontSize: 28, marginTop: 16 }}>for Pooja…</div>
          <div style={{ fontSize: 13, letterSpacing: ".3em", marginTop: 12, color: "#eecfc6" }}><span data-load-count>0</span>% LOVE LOADED</div>
        </div>
      </div>

      {/* NAV */}
      <header style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(255,247,242,.72)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(232,207,198,.7)" }}>
        <div className="wrap" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 13, paddingBottom: 13, gap: 12 }}>
          <a href="#top" className="magnetic" style={{ fontWeight: 700, letterSpacing: ".06em", textDecoration: "none", fontSize: 14, display: "inline-block" }}><span style={{ color: "var(--rose)", fontSize: 20, marginRight: 8 }}>♡</span>FOR POOJA</a>
          <nav style={{ display: "flex", gap: 18, fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", flexWrap: "wrap", justifyContent: "flex-end" }}>
            <a href="#story" style={{ textDecoration: "none" }}>Our Story</a>
            <a href="#reasons" style={{ textDecoration: "none" }}>Why You</a>
            <a href="#wall" style={{ textDecoration: "none" }}>Little Things</a>
            <a href="#letter" style={{ textDecoration: "none" }}>Letter</a>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section id="top" data-hero style={{ minHeight: "100svh", display: "grid", placeItems: "center", padding: "128px 0 96px", overflow: "hidden", background: "radial-gradient(ellipse at 50% 38%, #fffdf9 0%, var(--cream) 55%, #f6ddd2 100%)" }}>
        <div data-orb aria-hidden style={{ position: "absolute", width: "min(88vw,720px)", aspectRatio: 1, borderRadius: "50%", border: "1px solid rgba(198,93,116,.24)", left: "50%", top: "48%", transform: "translate(-50%,-50%)", boxShadow: "0 0 0 44px rgba(198,93,116,.03), 0 0 0 110px rgba(198,93,116,.02)" }} />
        <div data-hero-canvas-wrap style={{ position: "absolute", inset: 0 }}><HeartCanvas /></div>
        <div data-hero-content style={{ textAlign: "center", position: "relative", zIndex: 2, padding: "0 20px", maxWidth: 940 }}>
          <p data-hero-fade className="eyebrow">✦ 4+ years &amp; counting ✦</p>
          <h1 className="serif" style={{ fontSize: "clamp(56px,13vw,132px)", lineHeight: .94, letterSpacing: "-.04em", fontWeight: 500, margin: "18px 0 0", perspective: 700 }}>
            <span className="line-mask"><span data-split>My dearest</span></span>
            <span className="line-mask"><em data-split style={{ color: "var(--rose)" }}>Pooja.</em></span>
          </h1>
          <p data-hero-fade style={{ maxWidth: 540, margin: "26px auto 0", color: "var(--muted)", fontSize: "clamp(15px,2.4vw,18px)", lineHeight: 1.85 }}>
            To the kindest heart I know — the girl who turned ordinary days into my favorite memories. This little corner of the internet exists for one reason: <strong style={{ color: "var(--ink)" }}>to remind you how deeply, endlessly, completely you are loved.</strong>
          </p>
          <div data-hero-fade style={{ marginTop: 32, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <a className="btn btn-solid magnetic" data-cursor="read" href="#letter">Read your letter ↓</a>
            <button className="btn magnetic" data-cursor="burst" type="button" onClick={(e) => burstHearts(e.clientX, e.clientY, 30)}>Tap for hearts ♡</button>
          </div>
          <div style={{ marginTop: 38, display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
            {["My girlfriend", "My best friend", "My Valine", "My home"].map((chip) => (
              <span key={chip} data-hero-chip style={{ fontSize: 12, letterSpacing: ".06em", padding: "8px 14px", borderRadius: 999, border: "1px solid var(--line)", background: "rgba(255,255,255,.65)", color: "var(--wine)", display: "inline-block" }}>{chip} ♡</span>
            ))}
          </div>
        </div>
        <div data-hero-fade style={{ position: "absolute", bottom: 22, left: "50%", transform: "translateX(-50%)", fontSize: 10, letterSpacing: ".22em", textTransform: "uppercase", color: "#a58780", textAlign: "center", zIndex: 2 }}>
          Keep scrolling, beautiful
          <span style={{ display: "block", width: 1, height: 28, background: "var(--rose)", margin: "10px auto 0" }} />
        </div>
      </section>

      {/* MARQUEE */}
      <div aria-hidden style={{ background: "var(--ink)", color: "#fff7f2", overflow: "hidden", padding: "16px 0", transform: "rotate(-1.1deg) scale(1.02)" }}>
        <div data-marquee className="marquee-track serif" style={{ fontSize: "clamp(18px,3.4vw,28px)", fontStyle: "italic" }}>
          {[0, 1].map((half) => (
            <span key={half} style={{ display: "flex" }}>
              {Array.from({ length: 4 }).map((_, i) => (
                <span key={i} style={{ paddingRight: 18 }}>I love you, Pooja <b style={{ color: "var(--rose2)", fontStyle: "normal" }}>♥</b>&nbsp; 4+ years &amp; forever <b style={{ color: "var(--gold)", fontStyle: "normal" }}>✦</b>&nbsp;</span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* STATS */}
      <section data-stats style={{ background: "var(--wine)", color: "#fff6f0" }}>
        <div className="wrap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 8, padding: "46px 22px" }}>
          {STATS.map((s) => (
            <div key={s.label} data-stat style={{ textAlign: "center", padding: "10px 6px" }}>
              <div className="serif" style={{ fontSize: "clamp(34px,7vw,52px)", lineHeight: 1 }}>
                {s.target ? <><span data-count={s.target}>0</span>{s.suffix}</> : s.display}
              </div>
              <div style={{ fontSize: 11, letterSpacing: ".16em", textTransform: "uppercase", color: "#eecfc6", marginTop: 8 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* INTRO */}
      <section style={{ padding: "96px 0 80px", overflow: "hidden" }}>
        <div className="wrap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(290px,1fr))", gap: 48, alignItems: "center" }}>
          <div data-reveal>
            <p className="eyebrow">A few things I adore</p>
            <h2 className="serif" style={{ fontSize: "clamp(36px,6vw,60px)", lineHeight: 1.08, letterSpacing: "-.03em", fontWeight: 500, margin: "16px 0 20px" }}>
              <span data-split-scroll>You make being you</span><br />
              <span>look like </span><em data-split-scroll style={{ color: "var(--rose)" }}>magic.</em>
            </h2>
            <p style={{ color: "var(--muted)", lineHeight: 1.9, fontSize: 16, margin: 0 }}>Pooja, you have this rare way of making people feel seen. Your warmth, your patience, the way you care so deeply — it says everything about the beautiful person you are.</p>
            <p style={{ color: "var(--muted)", lineHeight: 1.9, fontSize: 16 }}>And when the world gets loud, just being near you feels like finding my way home. Four years in, and I still look at you and think: <em className="serif" style={{ color: "var(--wine)", fontSize: 18 }}>how did I get this lucky?</em></p>
            <blockquote className="serif" style={{ margin: "26px 0 0", padding: "6px 0 6px 20px", borderLeft: "2px solid var(--peach)", fontStyle: "italic", fontSize: 21, lineHeight: 1.5, color: "var(--wine)" }}>“My favorite place will always be wherever you are.”</blockquote>
          </div>
          <div data-reveal data-delay="0.12">
            <div data-seal style={{ width: "min(78vw,340px)", aspectRatio: 1, margin: "0 auto", borderRadius: "50%", background: "linear-gradient(145deg,#f6ddd2,#e9b3a6 55%,#d4878a)", display: "grid", placeItems: "center", position: "relative", boxShadow: "24px 30px 70px rgba(157,91,91,.20)", transform: "rotate(-6deg)" }}>
              <div style={{ position: "absolute", inset: 13, border: "1px solid rgba(255,255,255,.55)", borderRadius: "50%" }} />
              <div style={{ textAlign: "center", color: "#fff9f2" }}>
                <span data-beat style={{ display: "inline-block", fontSize: 46, lineHeight: 1 }}>♥</span>
                <div className="serif" style={{ fontStyle: "italic", fontSize: 50, marginTop: 10 }}>Pooja</div>
                <div style={{ fontSize: 9, letterSpacing: ".24em", textTransform: "uppercase", marginTop: 10 }}>my favorite person · est. 4+ years ago</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section id="story" style={{ padding: "90px 0", background: "var(--cream2)", overflow: "hidden" }}>
        <div className="wrap">
          <div data-reveal style={{ textAlign: "center" }}>
            <p className="eyebrow">Our story so far</p>
            <h2 className="serif" style={{ fontSize: "clamp(36px,6vw,60px)", fontWeight: 500, letterSpacing: "-.03em", margin: "14px 0 10px" }}><span data-split-scroll>4+ years of </span><em data-split-scroll style={{ color: "var(--rose)" }}>us.</em></h2>
            <p style={{ color: "var(--muted)", maxWidth: 520, margin: "0 auto", lineHeight: 1.8 }}>Every chapter with you is my favorite chapter. And somehow, the best parts of our story are still waiting to be written.</p>
          </div>
          <div data-timeline style={{ maxWidth: 760, margin: "56px auto 0", position: "relative" }}>
            <div aria-hidden style={{ position: "absolute", left: 19, top: 6, bottom: 6, width: 2, background: "rgba(198,93,116,.16)", borderRadius: 2 }} />
            <div data-tl-line className="tl-progress" aria-hidden style={{ position: "absolute", left: 19, top: 6, bottom: 6, width: 2, background: "linear-gradient(var(--peach), var(--rose), var(--wine))", borderRadius: 2 }} />
            {TIMELINE.map((t, i) => (
              <article key={t.year} style={{ display: "grid", gridTemplateColumns: "40px 1fr", gap: 18, marginBottom: i === TIMELINE.length - 1 ? 0 : 34 }}>
                <span data-tl-dot style={{ width: 40, height: 40, borderRadius: "50%", background: i === TIMELINE.length - 1 ? "var(--wine)" : "#fff", border: "2px solid var(--rose)", display: "grid", placeItems: "center", color: i === TIMELINE.length - 1 ? "#fff" : "var(--rose)", fontSize: 16, zIndex: 1 }}>♥</span>
                <div data-tl-card style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 22, padding: "24px 24px 20px", boxShadow: "0 14px 36px rgba(126,52,72,.07)", perspective: 600 }}>
                  <div style={{ fontSize: 11, letterSpacing: ".18em", textTransform: "uppercase", color: "var(--rose)", fontWeight: 700 }}>{t.year}</div>
                  <h3 className="serif" style={{ fontSize: 26, fontWeight: 600, margin: "8px 0 8px" }}>{t.title}</h3>
                  <p style={{ color: "var(--muted)", lineHeight: 1.8, fontSize: 15, margin: 0 }}>{t.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* REASONS — PINNED HORIZONTAL (desktop) */}
      <section id="reasons" data-h-section style={{ padding: "90px 0", overflow: "hidden" }}>
        <div className="wrap">
          <div data-reveal style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 24, flexWrap: "wrap", marginBottom: 40 }}>
            <div>
              <p className="eyebrow">If I had to put it into words · keep scrolling →</p>
              <h2 className="serif" style={{ fontSize: "clamp(36px,6vw,58px)", fontWeight: 500, letterSpacing: "-.03em", margin: "14px 0 0", lineHeight: 1.05 }}><span data-split-scroll>There&apos;s so much</span><br /><span data-split-scroll>to love about you.</span></h2>
            </div>
            <p style={{ color: "var(--muted)", maxWidth: 280, lineHeight: 1.8, fontSize: 14, margin: 0 }}>And still, somehow, a list could never hold all of it. This is only the beginning.</p>
          </div>
        </div>
        <div data-h-viewport className="h-viewport">
          <div data-h-track className="h-track" style={{ padding: "6px max(22px, calc((100vw - 1140px)/2 + 22px)) 22px" }}>
            {REASONS.map((r) => (
              <article key={r.n} data-h-card className="tilt" data-cursor="you" style={{ flex: "0 0 min(78vw,340px)", background: "#fff", border: "1px solid var(--line)", borderRadius: 24, padding: "30px 28px", boxShadow: "0 18px 44px rgba(126,52,72,.09)", perspective: 700 }}>
                <div className="tilt-inner">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="serif" style={{ fontStyle: "italic", color: "var(--rose)", fontSize: 20 }}>{r.n}</span>
                    <span style={{ fontSize: 10, letterSpacing: ".16em", textTransform: "uppercase", color: "var(--muted)" }}>{r.tag}</span>
                  </div>
                  <div style={{ color: "var(--rose)", fontSize: 26, marginTop: 30 }}>♡</div>
                  <h3 className="serif" style={{ fontSize: 26, fontWeight: 600, margin: "12px 0 10px", lineHeight: 1.2 }}>{r.title}</h3>
                  <p style={{ color: "var(--muted)", lineHeight: 1.8, fontSize: 14, margin: 0 }}>{r.text}</p>
                </div>
              </article>
            ))}
            <div data-h-card style={{ flex: "0 0 min(78vw,300px)", display: "grid", placeItems: "center", textAlign: "center", padding: 24 }}>
              <div>
                <div style={{ fontSize: 40, color: "var(--rose)" }}>∞</div>
                <p className="serif" style={{ fontStyle: "italic", fontSize: 22, color: "var(--wine)", lineHeight: 1.4 }}>…and a million<br />reasons more.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LITTLE THINGS I CARRY WITH ME */}
      <section id="wall" style={{ padding: "90px 0", background: "var(--cream2)", overflow: "hidden" }}>
        <div className="wrap">
          <div data-reveal style={{ textAlign: "center" }}>
            <p className="eyebrow">Little things I carry with me</p>
            <h2 className="serif" style={{ fontSize: "clamp(36px,6vw,58px)", fontWeight: 500, letterSpacing: "-.03em", margin: "14px 0 10px" }}><span data-split-scroll>My heart keeps </span><em data-split-scroll style={{ color: "var(--rose)" }}>choosing you.</em></h2>
            <p style={{ color: "var(--muted)", maxWidth: 540, margin: "0 auto 42px", lineHeight: 1.8 }}>Not every love fits into a grand gesture. Most of mine lives in the quiet, ordinary moments I get to share with you.</p>
          </div>
          <LoveWall />
        </div>
      </section>

      {/* PROMISES */}
      <section style={{ padding: "90px 0", overflow: "hidden" }}>
        <div className="wrap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(290px,1fr))", gap: 44, alignItems: "center" }}>
          <div data-reveal>
            <p className="eyebrow">My promises to you</p>
            <h2 className="serif" style={{ fontSize: "clamp(34px,5.5vw,54px)", fontWeight: 500, lineHeight: 1.1, letterSpacing: "-.03em", margin: "14px 0 16px" }}><span data-split-scroll>Not just words.</span><br /><em data-split-scroll style={{ color: "var(--rose)" }}>Vows in progress.</em></h2>
            <p style={{ color: "var(--muted)", lineHeight: 1.85, maxWidth: 460 }}>Anyone can say “I love you.” I want you to feel it — in how I show up, how I listen, and how I choose you, over and over, every single day.</p>
          </div>
          <div data-promises style={{ display: "grid", gap: 12 }}>
            {PROMISES.map((p) => (
              <div key={p} data-promise style={{ display: "flex", gap: 14, alignItems: "flex-start", background: "#fff", border: "1px solid var(--line)", borderRadius: 18, padding: "18px 20px" }}>
                <span style={{ color: "var(--rose)", fontSize: 18, lineHeight: 1.4 }}>♥</span>
                <p style={{ margin: 0, lineHeight: 1.7, fontSize: 15 }}>{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LETTER */}
      <section id="letter" data-letter style={{ background: "linear-gradient(160deg, var(--wine) 0%, var(--wine-dark) 100%)", color: "#fff6f0", padding: "110px 0", overflow: "hidden" }}>
        <div data-letter-bg className="big-heart-bg serif" aria-hidden>♥</div>
        <HeartCanvas density={0.55} />
        <div className="wrap" style={{ maxWidth: 720, textAlign: "center", position: "relative", zIndex: 2 }}>
          <p data-letter-reveal className="eyebrow" style={{ color: "var(--peach)" }}>Just between us</p>
          <h2 data-letter-reveal className="serif" style={{ fontSize: "clamp(40px,8vw,72px)", fontWeight: 500, lineHeight: 1.05, margin: "18px 0 22px" }}>My Valine,<br />my Pooja.</h2>
          <p data-letter-words style={{ color: "#fff0e8", lineHeight: 2, fontSize: "clamp(16px,2.6vw,19px)", fontWeight: 500 }}>
            I love you more than I can fit into one little page — more than these words, these hearts, this whole website combined. Thank you for four unforgettable years: for your gentle heart, your beautiful soul, your patience with me, and every single laugh we have shared along the way.
          </p>
          <p data-letter-reveal style={{ color: "#f2d9d2", lineHeight: 1.95, fontSize: "clamp(15px,2.4vw,17px)" }}>
            If I had one wish, it wouldn&apos;t be for more time — it would be to meet you earlier, so I could love you longer. Until then, I&apos;ll spend every day making sure you never doubt this: <strong style={{ color: "#fff" }}>you are cherished, you are adored, and you are so, so loved.</strong>
          </p>
          <p data-letter-reveal data-finale className="serif" style={{ fontStyle: "italic", fontSize: 27, color: "#f3bdb2", marginTop: 30 }}>All my love, always — forever yours ♡</p>
          <div data-letter-reveal>
            <button className="btn magnetic" data-cursor="shower" type="button" onClick={(e) => { burstHearts(e.clientX, e.clientY, 30); heartShower(1800); }} style={{ marginTop: 26, background: "transparent", color: "#fff6f0", borderColor: "rgba(243,198,179,.65)" }}>
              Send a little love ♥
            </button>
          </div>
          {!loaded && <span aria-hidden style={{ display: "none" }} />}
        </div>
      </section>

      <footer style={{ padding: "30px 20px", textAlign: "center", color: "#967c76", fontSize: 12, letterSpacing: ".06em", lineHeight: 1.8 }}>
  Made for Pooja, with all the love in my heart <span style={{ color: "var(--rose)" }}>♥</span><br />
  4+ years down · forever to go · every moment, still falling for you
</footer>
    </main>
  );
}
