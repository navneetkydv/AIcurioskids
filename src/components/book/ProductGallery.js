"use client";

import { useRef, useState } from "react";
import Image from "next/image";

const ytThumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

function PlayIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M8 5.14v13.72a1 1 0 001.5.86l11-6.86a1 1 0 000-1.72l-11-6.86A1 1 0 008 5.14z" />
    </svg>
  );
}

function Arrow({ dir }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}

export default function ProductGallery({ items, badge }) {
  const [index, setIndex] = useState(0);
  const [ytPlaying, setYtPlaying] = useState(false);
  const [zoom, setZoom] = useState(null);
  const touchStartX = useRef(null);

  if (!items?.length) return null;

  const item = items[index];
  const isImage = item.type === "image";

  function go(i) {
    setYtPlaying(false);
    setZoom(null);
    setIndex((i + items.length) % items.length);
  }

  function onMove(e) {
    if (!isImage || !window.matchMedia("(hover: hover)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    });
  }

  return (
    <div className="space-y-4">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Product images and video"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(index - 1);
          if (e.key === "ArrowRight") go(index + 1);
        }}
        onMouseMove={onMove}
        onMouseLeave={() => setZoom(null)}
        onTouchStart={(e) => {
          touchStartX.current = isImage ? e.touches[0].clientX : null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current == null) return;
          const dx = e.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
          touchStartX.current = null;
        }}
        className={`group relative aspect-[4/5] overflow-hidden rounded-xl border border-[var(--color-section)] shadow-[var(--shadow-soft)] ${
          isImage
            ? "bg-gradient-to-br from-[var(--color-section)] via-white to-[var(--color-bg)]"
            : "bg-black"
        }`}
      >
        {item.type === "image" && (
          <div
            className="absolute inset-0 transition-transform duration-200 ease-out"
            style={{
              transform: zoom ? "scale(1.9)" : "scale(1)",
              transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : "center",
              cursor: zoom ? "zoom-in" : "default",
            }}
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              priority={index === 0}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-contain p-6 sm:p-10"
            />
          </div>
        )}

        {item.type === "video" && (
          <video
            key={item.src}
            className="h-full w-full object-contain"
            controls
            playsInline
            preload="metadata"
            poster={item.poster}
            aria-label={item.alt}
          >
            <source src={item.src} type="video/mp4" />
          </video>
        )}

        {item.type === "youtube" &&
          (ytPlaying ? (
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${item.id}?autoplay=1&rel=0&modestbranding=1`}
              title={item.alt}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <button
              type="button"
              onClick={() => setYtPlaying(true)}
              aria-label={`Play video: ${item.alt}`}
              className="absolute inset-0 flex items-center justify-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ytThumb(item.id)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />
              <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-[var(--color-primary)] shadow-lg">
                <PlayIcon className="h-7 w-7" />
              </span>
            </button>
          ))}

        {badge && isImage && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[var(--color-accent)] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)] shadow">
            {badge}
          </span>
        )}

        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[var(--color-primary)] shadow transition-opacity focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <Arrow dir="left" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[var(--color-primary)] shadow transition-opacity focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <Arrow dir="right" />
            </button>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-xs text-white"
            >
              {index + 1} / {items.length}
            </span>
          </>
        )}
      </div>

      <ul className="flex gap-3 overflow-x-auto pb-1" aria-label="Choose an image or video">
        {items.map((it, i) => {
          const active = i === index;
          const isVideo = it.type !== "image";
          return (
            <li key={`${it.src || it.id}-${i}`} className="shrink-0">
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={isVideo ? "Play video" : `Show image ${i + 1}`}
                aria-current={active}
                className={`relative block h-16 w-16 overflow-hidden rounded-xl border bg-white sm:h-20 sm:w-20 ${
                  active
                    ? "border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/30"
                    : "border-gray-200 opacity-80 hover:opacity-100"
                }`}
              >
                {it.type === "image" && (
                  <Image src={it.src} alt="" fill sizes="80px" className="object-cover" />
                )}
                {it.type === "video" &&
                  (it.poster ? (
                    <Image src={it.poster} alt="" fill sizes="80px" className="object-cover" />
                  ) : (
                    <span className="absolute inset-0 bg-[var(--color-primary)]" />
                  ))}
                {it.type === "youtube" && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={ytThumb(it.id)} alt="" className="absolute inset-0 h-full w-full object-cover" />
                )}
                {isVideo && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-white">
                    <PlayIcon />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}