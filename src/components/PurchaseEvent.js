"use client";

import { useEffect } from "react";
import { trackMetaEvent } from "@/components/Analytics";

// Fires the purchase event once per order, even if the page is refreshed
export default function PurchaseEvent({ orderId, value }) {
  useEffect(() => {
    const key = `purchase_tracked_${orderId}`;
    try {
      if (localStorage.getItem(key)) return;
    } catch {}

    // The Pixel script can load after this page does, so wait for it briefly
    let tries = 0;
    const timer = setInterval(() => {
      if (window.fbq) {
        clearInterval(timer);
        trackMetaEvent("Purchase", { value, currency: "INR" });
        try {
          localStorage.setItem(key, "1");
        } catch {}
      } else if (++tries > 20) {
        clearInterval(timer);
      }
    }, 500);

    return () => clearInterval(timer);
  }, [orderId, value]);

  return null;
}