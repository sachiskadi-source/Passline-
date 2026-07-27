export default function StatusDot({ color = "mint", live = false, label }) {
  const colors = {
    mint: "bg-mint",
    fire: "bg-fire",
    brass: "bg-brass",
    steel: "bg-steel/60",
  };
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`h-2 w-2 rounded-full ${colors[color] || colors.mint} ${live ? "pulse-dot" : ""}`}
      />
      {label && <span className="text-xs font-mono uppercase tracking-wide">{label}</span>}
    </span>
  );
}
