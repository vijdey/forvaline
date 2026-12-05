const MOMENTS = [
  {
    mark: "01",
    title: "The little things",
    text: "Your hand finding mine without a word. The way you ask if I got home safely. Somehow, the smallest moments with you are the ones my heart keeps closest.",
  },
  {
    mark: "02",
    title: "The way you feel like home",
    text: "On the days when everything feels like too much, being beside you makes the world softer. I hope you know that I want to be that safe place for you, too.",
  },
  {
    mark: "03",
    title: "Every version of us",
    text: "I love who we were when this began, who we are today, and all the people we are still becoming. Whatever the next chapter holds, I want to meet it with you.",
  },
];

export function LoveWall() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))",
        gap: 18,
        alignItems: "stretch",
      }}
    >
      {MOMENTS.map((moment) => (
        <article
          key={moment.mark}
          data-wall-reveal
          style={{
            background: "#fff",
            border: "1px solid var(--line)",
            borderRadius: 24,
            padding: "30px 26px",
            boxShadow: "0 24px 60px rgba(126,52,72,.08)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="serif" style={{ color: "var(--rose)", fontStyle: "italic", fontSize: 20 }}>{moment.mark}</span>
            <span aria-hidden style={{ color: "var(--rose)", fontSize: 22 }}>♡</span>
          </div>
          <h3 className="serif" style={{ fontSize: 25, lineHeight: 1.2, fontWeight: 600, margin: "28px 0 12px", color: "var(--wine)" }}>
            {moment.title}
          </h3>
          <p style={{ color: "var(--muted)", lineHeight: 1.85, fontSize: 14, margin: 0 }}>{moment.text}</p>
        </article>
      ))}
    </div>
  );
}
