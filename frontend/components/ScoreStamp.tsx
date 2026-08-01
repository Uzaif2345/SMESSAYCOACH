function scoreColor(score: number) {
  if (score >= 70) return { ring: "border-forest", text: "text-forest" };
  if (score >= 50) return { ring: "border-amber-500", text: "text-amber-600" };
  return { ring: "border-redpen", text: "text-redpen" };
}

export default function ScoreStamp({
  score,
  size = "lg",
}: {
  score: number | null | undefined;
  size?: "lg" | "sm";
}) {
  const value = typeof score === "number" ? Math.round(score) : null;
  const { ring, text } = scoreColor(value ?? 0);
  const dims = size === "lg" ? "w-24 h-24 text-3xl" : "w-12 h-12 text-base";

  return (
    <div
      className={`rounded-full border-[3px] ${ring} flex items-center justify-center rotate-[-6deg] shrink-0 ${dims}`}
    >
      <span className={`font-mono font-semibold ${text}`}>
        {value ?? "—"}
      </span>
    </div>
  );
}
