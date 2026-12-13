"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

// Shows the bar whenever none of the listed sections is on screen
export default function StickyBuyBar({ hideWhenVisible = [], price }) {
  const [show, setShow] = useState(false);
  const key = hideWhenVisible.join(",");

  useEffect(() => {
    const els = key
      .split(",")
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!els.length) return;

    const visible = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) =>
        e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)
      );
      setShow(visible.size === 0);
    });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [key]);

  return (
    <div
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-section)] bg-white/95 px-4 pt-3 pr-20 backdrop-blur transition-transform duration-200 md:hidden ${
        show ? "translate-y-0" : "invisible translate-y-full"
      }`}
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[var(--color-primary)]">
          {price}
        </p>
        <Link href="/book/order" className="btn-primary !px-6 !py-2.5 text-sm">
          Order now
        </Link>
      </div>
    </div>
  );
}