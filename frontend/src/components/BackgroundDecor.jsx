const DECORATIONS = [
  { emoji: "✿", top: "6%", left: "8%", size: "2.4rem", rotate: "-12deg" },
  { emoji: "🩷", top: "14%", left: "88%", size: "2rem", rotate: "10deg" },
  { emoji: "✦", top: "78%", left: "6%", size: "2.2rem", rotate: "8deg" },
  { emoji: "🦋", top: "85%", left: "90%", size: "2.4rem", rotate: "-6deg" },
  { emoji: "♡", top: "40%", left: "4%", size: "1.8rem", rotate: "-4deg" },
  { emoji: "✿", top: "60%", left: "93%", size: "2rem", rotate: "14deg" },
  { emoji: "✦", top: "4%", left: "50%", size: "1.6rem", rotate: "0deg" },
  { emoji: "🌙", top: "92%", left: "45%", size: "1.8rem", rotate: "-8deg" },
];

export default function BackgroundDecor() {
  return (
    <div className="bg-decor" aria-hidden="true">
      {DECORATIONS.map((d, i) => (
        <span
          key={i}
          className="bg-decor-item"
          style={{ top: d.top, left: d.left, fontSize: d.size, transform: `rotate(${d.rotate})` }}
        >
          {d.emoji}
        </span>
      ))}
    </div>
  );
}
