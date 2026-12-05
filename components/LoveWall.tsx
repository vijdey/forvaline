"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { burstHearts } from "./Hearts";
import type { LoveNote } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger);

export function LoveWall() {
  const [loveCount, setLoveCount] = useState<number | null>(null);
  const [notes, setNotes] = useState<LoveNote[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const countRef = useRef<HTMLSpanElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const display = useRef({ v: 0 });

  const load = useCallback(async () => {
    try {
      const [l, n] = await Promise.all([fetch("/api/love"), fetch("/api/notes")]);
      if (l.ok) setLoveCount((await l.json()).loveCount);
      if (n.ok) setNotes((await n.json()).notes);
    } catch { setLoveCount((c) => c ?? 1461); }
  }, []);
  useEffect(() => { load(); }, [load]);

  // GSAP number tween — rolls like a slot machine, springs at the end
  useEffect(() => {
    if (loveCount === null || !countRef.current) return;
    const tween = gsap.to(display.current, {
      v: loveCount, duration: 0.9, ease: "power3.out",
      onUpdate: () => { if (countRef.current) countRef.current.textContent = Math.round(display.current.v).toLocaleString(); },
    });
    gsap.fromTo(countRef.current, { scale: 1.12 }, { scale: 1, duration: 0.5, ease: "elastic.out(1,0.55)" });
    return () => { tween.kill(); };
  }, [loveCount]);

  // Entrance choreography for everything inside the wall
  useEffect(() => {
    if (!wallRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-wall-reveal]", {
        y: 56, opacity: 0, rotateX: 10, transformOrigin: "50% 100%", duration: 1, ease: "power3.out", stagger: 0.1,
        scrollTrigger: { trigger: wallRef.current, start: "top 78%" },
      });
    }, wallRef);
    return () => ctx.revert();
  }, []);

  async function sendLove(e: React.MouseEvent<HTMLButtonElement>) {
    burstHearts(e.clientX, e.clientY, 26);
    setLoveCount((c) => (c ?? 1461) + 1);
    try { const r = await fetch("/api/love", { method: "POST" }); if (r.ok) setLoveCount((await r.json()).loveCount); } catch { /* optimistic stays */ }
  }

  async function submitNote(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true); setError("");
    try {
      const r = await fetch("/api/notes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, message }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Could not save your note");
      setNotes((prev) => [data.note, ...prev]);
      setMessage(""); setName(""); setSent(true);
      setTimeout(() => setSent(false), 3500);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong — please try again."); }
    finally { setSending(false); }
  }

  return (
    <div ref={wallRef}>
      <div data-wall-reveal style={{ textAlign: "center", background: "#fff", border: "1px solid var(--line)", borderRadius: 28, padding: "38px 22px", boxShadow: "0 24px 60px rgba(126,52,72,.10)" }}>
        <p className="eyebrow">Hearts sent to Pooja</p>
        <div className="serif" style={{ fontSize: "clamp(48px,10vw,78px)", lineHeight: 1, margin: "14px 0 6px", color: "var(--wine)" }}>
          <span ref={countRef}>0</span> <span style={{ color: "var(--rose)", fontSize: ".6em", display: "inline-block" }}>♥</span>
        </div>
        <p style={{ color: "var(--muted)", fontSize: 14, margin: "0 auto 22px", maxWidth: 430, lineHeight: 1.7 }}>Started at 1,461 — one for every day of our 4+ years. Tap below and watch it grow, just like us.</p>
        <button className="btn btn-solid magnetic" data-cursor="love" onClick={sendLove} type="button">Send Pooja a heart ♥</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 22, marginTop: 26, alignItems: "start" }}>
        <form data-wall-reveal onSubmit={submitNote} style={{ background: "var(--wine)", color: "#fff6f0", borderRadius: 28, padding: "30px 26px" }}>
          <p className="eyebrow" style={{ color: "var(--peach)" }}>Leave a love note</p>
          <h3 className="serif" style={{ fontSize: 28, fontWeight: 600, margin: "12px 0 8px" }}>Say it from the heart</h3>
          <p style={{ color: "#eecfc6", fontSize: 14, lineHeight: 1.7, margin: "0 0 18px" }}>Saved live through our little love server — full-stack, just like my feelings: front to back, no shortcuts.</p>
          <label style={{ display: "block", fontSize: 12, letterSpacing: ".08em", textTransform: "uppercase", marginBottom: 6, color: "#eecfc6" }}>Your name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Forever Yours" maxLength={40} style={{ marginBottom: 14 }} />
          <label style={{ display: "block", fontSize: 12, letterSpacing: ".08em", textTransform: "uppercase", marginBottom: 6, color: "#eecfc6" }}>Your note for her</label>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Pooja, you are…" maxLength={280} required />
          <div style={{ fontSize: 12, color: "#eecfc6", textAlign: "right", marginTop: 4 }}>{message.length}/280</div>
          {error && <p role="alert" style={{ background: "#ffffff22", borderRadius: 10, padding: "10px 12px", fontSize: 13 }}>{error}</p>}
          {sent && <p role="status" style={{ background: "#ffffff22", borderRadius: 10, padding: "10px 12px", fontSize: 13 }}>Saved with love ♥ She can read it any time.</p>}
          <button className="btn magnetic" type="submit" disabled={sending} style={{ width: "100%", justifyContent: "center", marginTop: 12, background: "#fff", color: "var(--wine)", borderColor: "#fff", opacity: sending ? .7 : 1 }}>
            {sending ? "Saving your love…" : "Pin it to her wall ♡"}
          </button>
        </form>

        <div style={{ display: "grid", gap: 16 }}>
          {notes.map((n, i) => (
            <article key={n.id} className="note-card" style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 20, padding: "22px 22px 18px", boxShadow: "0 12px 34px rgba(126,52,72,.08)", transform: `rotate(${i % 2 ? 0.6 : -0.6}deg)` }}>
              <div style={{ color: "var(--rose)", fontSize: 20 }}>♡</div>
              <p style={{ fontSize: 15, lineHeight: 1.75, margin: "8px 0 14px" }}>{n.message}</p>
              <footer style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", fontSize: 12, color: "var(--muted)" }}>
                <strong style={{ color: "var(--wine)" }}>— {n.name}</strong>
                <time>{new Date(n.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</time>
              </footer>
            </article>
          ))}
          {notes.length === 0 && <p style={{ color: "var(--muted)", textAlign: "center", padding: 20 }}>Loading love notes…</p>}
        </div>
      </div>
    </div>
  );
}
