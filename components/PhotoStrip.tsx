"use client";

import { useEffect, useRef, useState } from "react";
import type { Shot } from "./gallery";

// One event's photographs as a horizontal reel.
// - native overflow + proximity snap: touch swipes, trackpads, shift-wheel and
//   arrow keys (the region is focusable) all work with no carousel JS
// - fixed row height, natural widths: mixed portrait/landscape widths mean the
//   next picture always peeks past the edge — the scroll affordance is free
// - prev/next buttons exist only for fine pointers with hover (CSS)
// - Live Photos loop silently while half on screen (in a reel; a cover is a
//   still), and in the lightbox; reduced-motion or Save-Data visitors get the still
// - every photo opens a native <dialog> lightbox (focus trap + Esc for free)
// Every photo ships as 240/480/720px-tall AVIF + WebP (plus the 720 JPEG as
// the universal fallback); the browser picks format and size for its screen.
const HEIGHTS = [240, 480, 720];
const stem = (s: Shot) => s.src.replace(/\.jpg$/, "");
const srcSet = (s: Shot, ext: "avif" | "webp") =>
  HEIGHTS.map((h) => `${stem(s)}-${h}.${ext} ${Math.round((s.w * h) / s.h)}w`).join(", ");
// the lead photo is 220px tall on phones and at most 340px elsewhere; the rest
// are 70% of that (globals.css .strip ul / li)
// rendered plate height: phone / wide (every plate in a reel shares one height)
const reelSizes = (s: Shot, even: boolean) => {
  const [phone, wide] = even ? [112, 168] : [220, 280];
  return `(max-width: 480px) ${Math.round((s.w * phone) / s.h)}px, ${Math.round((s.w * wide) / s.h)}px`;
};

function Pic({ s, alt, sizes, lazy = true }: { s: Shot; alt: string; sizes: string; lazy?: boolean }) {
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(s, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(s, "webp")} sizes={sizes} />
      <img src={s.src} width={s.w} height={s.h} alt={alt} loading={lazy ? "lazy" : undefined} decoding="async" />
    </picture>
  );
}

// cover: the honours list shows one small cover per event (its lead shot, a still even
// for a Live Photo); the whole set opens in the lightbox, where Live Photos play
const COVER = { w: 112, h: 84 };
const coverSizes = (s: Shot) => `${Math.round(Math.max(COVER.w, (COVER.h * s.w) / s.h))}px`;

// even: every photo the same height (no enlarged lead) — for reels with no single hero shot
export default function PhotoStrip({ shots, label, lang, even = false, cover = false }: { shots: Shot[]; label: string; lang: "en" | "zh"; even?: boolean; cover?: boolean }) {
  const reel = useRef<HTMLDivElement>(null); // the element that actually scrolls
  const box = useRef<HTMLDialogElement>(null);
  const big = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const [idx, setIdx] = useState(0);
  // the lightbox list mounts on first open, so a page visit never fetches
  // the full-screen copies of photos nobody enlarged
  const [lb, setLb] = useState(false);
  const want = useRef(0);

  const calm = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

  useEffect(() => {
    const el = reel.current;
    if (!el) return;
    const update = () =>
      setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const io = calm()
      ? null
      : new IntersectionObserver(
          (es) =>
            es.forEach((e) => {
              const v = e.target as HTMLVideoElement;
              if (e.isIntersecting) v.play().catch(() => {});
              else v.pause();
            }),
          { threshold: 0.5 },
        );
    el.querySelectorAll("video").forEach((v) => io?.observe(v));
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      io?.disconnect();
    };
  }, []);

  const page = (dir: 1 | -1) =>
    reel.current?.scrollBy({ left: dir * reel.current.clientWidth * 0.8, behavior: calm() ? "auto" : "smooth" });

  const land = (i: number) => {
    const item = big.current?.children[i] as HTMLElement | undefined;
    if (!item) return;
    item.scrollIntoView({ behavior: "instant", inline: "start", block: "nearest" });
    if (!calm()) (item.querySelector("video") as HTMLVideoElement | null)?.play().catch(() => {});
  };
  const open = (i: number) => {
    const d = box.current;
    if (!d) return;
    d.showModal();
    setIdx(i);
    want.current = i;
    if (lb) land(i);
    else setLb(true); // first open: land once the list has mounted (effect below)
  };
  useEffect(() => {
    if (lb) land(want.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lb]);
  // the lightbox plays only the photo on screen: whenever that changes (paging, swiping,
  // opening), its Live Photo starts and every other one pauses. Calm visitors get
  // controls instead of autoplay.
  useEffect(() => {
    const list = big.current;
    if (!lb || !box.current?.open || !list) return;
    Array.from(list.children).forEach((li, i) => {
      const v = li.querySelector("video");
      if (!v) return;
      if (i === idx && !calm()) v.play().catch(() => {});
      else if (i !== idx) v.pause();
    });
  }, [idx, lb]);
  const step = (dir: 1 | -1) => {
    const n = Math.min(shots.length - 1, Math.max(0, idx + dir));
    (big.current?.children[n] as HTMLElement | undefined)?.scrollIntoView({
      behavior: calm() ? "instant" : "smooth",
      inline: "start",
      block: "nearest",
    });
  };
  // keep the counter honest when the visitor swipes inside the lightbox
  const onBigScroll = () => {
    const el = big.current;
    if (el) setIdx(Math.round(el.scrollLeft / el.clientWidth));
  };

  const zh = lang === "zh";
  const alt = (i: number) => shots[i].alt[zh ? 1 : 0];

  const lightbox = (
    <dialog
      ref={box}
      className="lightbox"
      aria-label={label}
      onClick={(e) => e.target === e.currentTarget && box.current?.close()}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
      onClose={() => box.current?.querySelectorAll("video").forEach((v) => v.pause())}
    >
      <ul ref={big} role="list" onScroll={onBigScroll}>
        {lb && shots.map((s, i) => (
          <li key={s.src}>
            {s.live ? (
              <video src={s.live} poster={`${stem(s)}-720.webp`} muted loop playsInline preload="none" controls={calm()} width={s.w} height={s.h} aria-label={alt(i)} />
            ) : (
              <Pic s={s} alt={alt(i)} sizes="100vw" />
            )}
          </li>
        ))}
      </ul>
      <p className="lb-cap" aria-live="polite">{alt(idx)}</p>
      <div className="lb-bar">
        <span className="lb-count">
          {idx + 1} / {shots.length}
        </span>
        <button type="button" onClick={() => step(-1)} disabled={idx === 0} aria-label={zh ? "上一张" : "Previous"}>
          ←
        </button>
        <button type="button" onClick={() => step(1)} disabled={idx === shots.length - 1} aria-label={zh ? "下一张" : "Next"}>
          →
        </button>
        <button type="button" onClick={() => box.current?.close()} aria-label={zh ? "关闭" : "Close"}>
          ✕
        </button>
      </div>
    </dialog>
  );

  if (cover) {
    const s = shots[0];
    return (
      <div className="hcover-wrap">
        <button
          type="button"
          className="plate hcover"
          onClick={() => open(0)}
          aria-label={zh ? `查看 ${label} 的 ${shots.length} 张照片` : `View ${shots.length} photos: ${label}`}
        >
          <Pic s={s} alt="" sizes={coverSizes(s)} />
          <span className="hc-n" aria-hidden="true">
            {shots.length}
          </span>
        </button>
        {lightbox}
      </div>
    );
  }

  return (
    <div className={`strip-wrap${even ? " even" : ""}${edge.start ? " at-start" : ""}${edge.end ? " at-end" : ""}`}>
      <div className="strip" ref={reel} role="region" aria-label={zh ? `${label} 照片` : `Photos: ${label}`} tabIndex={0}>
        <ul role="list">
          {shots.map((s, i) => (
            <li key={s.src}>
              <button
                type="button"
                className="plate"
                style={{ aspectRatio: `${s.w} / ${s.h}` }}
                onClick={() => open(i)}
                aria-label={zh ? `放大查看：${alt(i)}` : `Enlarge: ${alt(i)}`}
              >
                {s.live ? (
                  <video src={s.live} poster={`${stem(s)}-480.webp`} muted loop playsInline preload="none" width={s.w} height={s.h} aria-hidden="true" />
                ) : (
                  <Pic s={s} alt={alt(i)} sizes={reelSizes(s, even)} />
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <button type="button" className="strip-btn prev" aria-label={zh ? "上一组照片" : "Previous photos"} onClick={() => page(-1)} disabled={edge.start}>
        ←
      </button>
      <button type="button" className="strip-btn next" aria-label={zh ? "下一组照片" : "Next photos"} onClick={() => page(1)} disabled={edge.end}>
        →
      </button>
      {lightbox}
    </div>
  );
}
