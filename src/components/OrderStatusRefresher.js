"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function OrderStatusRefresher({ maxTries = 20, intervalMs = 3000 }) {
  const router = useRouter();
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (tries >= maxTries) return;
    const t = setTimeout(() => {
      router.refresh(); // re-runs the server check; this component disappears once the order is confirmed
      setTries((n) => n + 1);
    }, intervalMs);
    return () => clearTimeout(t);
  }, [tries, maxTries, intervalMs, router]);

  if (tries >= maxTries) {
    return (
      <p className="text-sm text-[var(--color-muted)]">
        This is taking longer than usual. If money was deducted, your order will be confirmed and
        you will get an email shortly. You can also contact us with the order number above.
      </p>
    );
  }
  return (
    <p className="text-sm text-[var(--color-muted)]" aria-live="polite">
      Checking again…
    </p>
  );
}