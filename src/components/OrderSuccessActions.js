"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";

// Put your number in international format, digits only (no + or spaces)
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "91XXXXXXXXXX";

export default function OrderSuccessActions({ orderId, orderNo, isCod }) {
  const audioRef = useRef(null);
  const [blocked, setBlocked] = useState(false);
function WhatsAppIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.65-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.2-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.04c0-5.22 4.25-9.47 9.48-9.47 2.53 0 4.9.99 6.69 2.78a9.4 9.4 0 0 1 2.77 6.7c0 5.22-4.25 9.46-9.46 9.46zM20.07 3.93A11.38 11.38 0 0 0 12.05.5C5.77.5.66 5.6.66 11.88c0 2 .52 3.96 1.52 5.69L.55 23.5l6.08-1.59a11.37 11.37 0 0 0 5.42 1.38h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.18-5.9-3.38-8.07z" />
    </svg>
  );
}
  // Play the sound once per order (so a refresh doesn't replay it)
  useEffect(() => {
    const key = `order-sound-${orderId}`;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {}

    const audio = audioRef.current;
    if (!audio) return;

    audio
      .play()
      .then(() => {
        try { sessionStorage.setItem(key, "1"); } catch {}
      })
      .catch(() => {
        // Browser blocked autoplay (no user interaction yet)
        setBlocked(true);
      });
  }, [orderId]);

  const playNow = () => {
    audioRef.current?.play().catch(() => {});
    setBlocked(false);
    try { sessionStorage.setItem(`order-sound-${orderId}`, "1"); } catch {}
  };

  const message = `Hi! I just ${isCod ? "placed" : "confirmed"} a book order. My order number is ${orderNo}.`;
  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <>
      <audio ref={audioRef} src="/sounds/success.mp3" preload="auto" />

     <a
  href={waLink}
  target="_blank"
  rel="noopener noreferrer"
  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#25D366] px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-[#1EBE5A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128C7E] active:scale-[0.98]"
>
  <WhatsAppIcon className="h-5 w-5" />
  Continue on WhatsApp
</a>
      {blocked && (
        <button type="button" onClick={playNow} className="mb-3 text-sm underline">
          🔊 Play success sound
        </button>
      )}
    </>
  );
}