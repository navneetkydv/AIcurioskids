"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { trackMetaEvent } from "@/components/Analytics";
import { getStoredUTM } from "@/components/UTMCapture";
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "91XXXXXXXXXX";
  const message = encodeURIComponent(
    "Hi! I'm interested in the 4-week live AI course for my child."
  );
  const href = `https://wa.me/${number.replace(/\D/g, "")}?text=${message}`;


const LEADS_ENDPOINT = "/api/leads";

const inputCls =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 outline-none focus:ring-2 focus:ring-[var(--color-secondary)]";

export default function DemoClassButton({ label = "Book a Free demo class" }) {
  const dialogRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | submitting | error
  const [errorMsg, setErrorMsg] = useState("");

  // Open/close the native dialog and lock page scroll while it is open
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // If the visitor comes back from WhatsApp with the Back button, reset the popup
  useEffect(() => {
    function onPageShow(e) {
      if (e.persisted) {
        setStatus("idle");
        setOpen(false);
      }
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  function close() {
    setOpen(false);
    setStatus("idle");
    setErrorMsg("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (status === "submitting") return;

    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const website = String(form.get("website") || ""); // honeypot
    // Accepts "+91 98765 43210", "09876543210" etc. and keeps the last 10 digits
    const phone = String(form.get("phone") || "").replace(/\D/g, "").slice(-10);

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      setStatus("error");
      return;
    }

    setStatus("submitting");
    setErrorMsg("");

    // Save the lead (wait at most 4 seconds), then always continue to WhatsApp.
    // The WhatsApp message carries the details, so a backend hiccup never loses the lead.
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      const res = await fetch(LEADS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          source: "demo_popup",
          resourceType: "demo-class",
          message: "Requested a free demo class (popup)",
          website,
          ...getStoredUTM(),
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) console.error("Lead was not saved. Status:", res.status);
    } catch (err) {
      console.error("Lead save failed:", err);
    }

    trackMetaEvent("Lead");

  
    window.location.assign(href);
  }

  return (
    <>
      <div className="glow-btn w-full">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className="btn-primary w-full text-center leading-snug"
        >
          {label}
        </button>
      </div>

      <dialog
        ref={dialogRef}
        onClose={close}
        onClick={(e) => {
          // A click on the dimmed backdrop targets the dialog element itself
          if (e.target === e.currentTarget) close();
        }}
        aria-labelledby="demo-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 text-[var(--color-body)] shadow-2xl backdrop:bg-black/50"
      >
        <div className="relative p-6 sm:p-8">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-muted)] hover:bg-[var(--color-section)]"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M6 18L18 6" />
            </svg>
          </button>

          <h2 id="demo-title" className="pr-10 text-2xl">
            Book your Free demo class
          </h2>
          <p className="prose-muted mb-5 mt-1 text-sm">
            Share your details and we&apos;ll continue on WhatsApp to find a time that suits you.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />

            <div>
              <label htmlFor="demo-name" className="mb-1.5 block text-sm font-medium">
                Your name
              </label>
              <input
                id="demo-name"
                name="name"
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
                autoFocus
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="demo-email" className="mb-1.5 block text-sm font-medium">
                Email
              </label>
              <input
                id="demo-email"
                name="email"
                type="email"
                required
                maxLength={200}
                autoComplete="email"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="demo-phone" className="mb-1.5 block text-sm font-medium">
                Mobile / WhatsApp number
              </label>
              <div className="flex">
                <span className="inline-flex items-center rounded-l-xl border border-r-0 border-gray-200 bg-[var(--color-section)] px-3 text-sm text-[var(--color-muted)]">
                  +91
                </span>
                <input
                  id="demo-phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  required
                  maxLength={15}
                  autoComplete="tel-national"
                  placeholder="9876543210"
                  className={`${inputCls} rounded-l-none`}
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-sm text-red-600" role="alert">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="btn-primary w-full disabled:opacity-60"
            >
              {status === "submitting" ? "Opening WhatsApp…" : "Continue"}
            </button>

            <p className="text-center text-xs text-[var(--color-muted)]">
              You&apos;ll be taken to WhatsApp to message us. We use your details only to
              contact you about the demo class.{" "}
              <Link href="/privacy" className="underline">
                Privacy Policy
              </Link>
            </p>
          </form>
        </div>
      </dialog>
    </>
  );
}