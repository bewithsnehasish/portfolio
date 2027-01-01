import { clamp, dither } from "@/lib/pixels";

const S = `
...##########...
..############..
.##############.
.#####....#####.
.####......####.
.####...........
.######.........
.############...
..#############.
...############.
.........######.
...........####.
.####......####.
.#####....#####.
.##############.
..############..
...##########...`
  .trim()
  .split("\n");

// An S lit from the top, in the same dots as the mountains and the city.
const shades = [1, 2, 3, 4, 5].map((shade) => ({
  shade,
  dots: S.flatMap((row, y) =>
    [...row].map((dot, x) => {
      const light = 4.5 - (y / S.length) * 2.9 - (x / row.length) * 0.5;
      return dot === "#" && clamp(dither(light, x, y), 1, 5) === shade ? `M${x} ${y}h1v1h-1z` : "";
    }),
  ).join(""),
}));

export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 17" shapeRendering="crispEdges" aria-hidden className={className}>
      {shades.map(({ shade, dots }) => (
        <path key={shade} d={dots} fill={`var(--shade-${shade})`} />
      ))}
    </svg>
  );
}
