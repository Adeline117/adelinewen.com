import { WALL } from "./wall";

// A row of small photos drifting past under the highlights: the range of stages, not any
// one picture. Pure CSS (each row is the list twice, translated by
// half its width); each photo is a .plate like every other photo on the site.
// A row stops under the pointer; reduced motion gets plain scrollable rows.
// The first pass of the row carries a description, so the photos can be found in image
// search; the repeats (there only to make the loop seamless) stay silent.
export default function PhotoWall({ label, alt }: { label: string; alt: string }) {
  return (
    <div className="wall" role="group" aria-label={label}>
      {WALL.map((row, r) => (
        <div className={`wall-row${r % 2 ? " rev" : ""}`} key={r}>
          <ul className="wall-track">
            {/* the list is short, so each half of the loop holds it twice: a half
                always outruns the widest screen, and the -50% loop stays seamless */}
            {[0, 1, 2, 3].map((copy) =>
              row.map(([n, w]) => {
                const f = `/photos/stage/wall/${String(n).padStart(2, "0")}`;
                return (
                  <li key={`${copy}-${n}`} aria-hidden={copy === 1 || undefined}>
                    <span className="plate">
                      <picture>
                        <source type="image/avif" srcSet={`${f}-240.avif 1x, ${f}-480.avif 2x`} />
                        <img src={`${f}-240.webp`} srcSet={`${f}-240.webp 1x, ${f}-480.webp 2x`} width={w} height={240} alt={copy === 0 ? alt : ""} loading="lazy" decoding="async" />
                      </picture>
                    </span>
                  </li>
                );
              }),
            )}
          </ul>
        </div>
      ))}
    </div>
  );
}
