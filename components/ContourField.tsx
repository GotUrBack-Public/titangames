/**
 * Ruhiges Standard-Motiv für Spiele ohne eigene Hero-Animation:
 * Höhenlinien in der Spielfarbe. Rein statisch (SVG), keine Bewegung.
 */
export function ContourField({ className = "", seed = 3 }: { className?: string; seed?: number }) {
  const lines = Array.from({ length: 26 }, (_, k) => {
    const y = 40 + k * 26;
    const pts: string[] = [];
    for (let x = 0; x <= 1600; x += 40) {
      const dy =
        Math.sin((x + k * 37 * seed) / 210) * 22 +
        Math.sin((x * 0.6 + k * 91) / 97) * 9 +
        Math.cos((x + seed * 120) / 400 + k / 5) * 30;
      pts.push(`${x},${(y + dy).toFixed(1)}`);
    }
    return `M${pts.join(" L")}`;
  });
  return (
    <svg
      viewBox="0 0 1600 760"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
    >
      {lines.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="var(--g-accent)"
          strokeOpacity={i % 5 === 0 ? 0.45 : 0.14}
          strokeWidth={i % 5 === 0 ? 1.4 : 1}
        />
      ))}
    </svg>
  );
}
