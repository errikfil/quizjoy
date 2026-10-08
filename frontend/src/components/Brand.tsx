export function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className={`brand ${light ? "brand-light" : ""}`}>
      <span className="brand-symbol" aria-hidden="true">
        ✦
      </span>
      quiz<span>joy</span>
      <span className="brand-dot">!</span>
    </span>
  );
}
export function Cover({
  theme = "purple",
  small = false,
}: {
  theme?: string;
  small?: boolean;
}) {
  return (
    <div
      className={`quiz-cover theme-${theme} ${small ? "cover-small" : ""}`}
      aria-hidden="true"
    >
      <span className="cover-orbit" />
      <span className="cover-shape one">
        {theme === "blue" ? "◎" : theme === "green" ? "✳" : "▲"}
      </span>
      <span className="cover-shape two">{theme === "blue" ? "→" : "◆"}</span>
      <span className="cover-shape three">●</span>
      <span className="cover-star">✦</span>
      <span className="cover-label">
        {theme === "blue"
          ? "EXPLORE"
          : theme === "green"
            ? "DISCOVER"
            : theme === "orange"
              ? "LET’S PLAY"
              : "THINK. PLAY."}
      </span>
    </div>
  );
}
