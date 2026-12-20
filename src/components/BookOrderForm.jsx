"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Script from "next/script";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as PE from "@/components/PurchaseEvent";
console.log("PurchaseEvent exports:", Object.keys(PE), typeof PE.default);
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CreditCard,
} from "lucide-react";
import { bookOrderSchema, INDIAN_STATES } from "@/lib/bookValidations";
import {
  BOOK_TITLE,
  BOOK_PRICE_INR,
  BOOK_MRP_INR,
  COD_FEE_INR,
} from "@/lib/book";
import { getStoredUTM } from "@/components/UTMCapture";
import { trackMetaEvent } from "@/components/Analytics";

const inr = (n) => `₹${n.toLocaleString("en-IN")}`;

const inputCls =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 outline-none focus:ring-2 focus:ring-[var(--color-secondary)]";

function Field({ id, label, optional, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
        {optional && (
          <span className="font-normal text-[var(--color-muted)]">
            {" "}
            (optional)
          </span>
        )}
      </label>
      {children}
      {error && <p className="mt-1 text-sm text-red-600">{error.message}</p>}
    </div>
  );
}

function PaymentOption({
  value,
  selected,
  onChange,
  icon: Icon,
  title,
  text,
  badge,
}) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${
        selected
          ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5 ring-1 ring-[var(--color-primary)]"
          : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <input
        type="radio"
        name="payment_method"
        value={value}
        checked={selected}
        onChange={() => onChange(value)}
        className="mt-1 accent-[var(--color-primary)]"
      />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
          <Icon className="h-4 w-4" aria-hidden="true" />
          {title}
          {badge && (
            <span className="rounded-full bg-[var(--color-accent)]/25 px-2 py-0.5 text-xs font-medium text-[var(--color-primary)]">
              {badge}
            </span>
          )}
        </span>
        <span className="mt-0.5 block text-sm text-[var(--color-muted)]">
          {text}
        </span>
      </span>
    </label>
  );
}

export default function BookOrderForm() {
  const [step, setStep] = useState("details"); // details | checkout | success
  const [details, setDetails] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("online");
  const [status, setStatus] = useState("idle"); // idle | creating | paying | verifying
  const [errorMsg, setErrorMsg] = useState("");
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(bookOrderSchema),
    defaultValues: { child_class: "", state: "" },
  });

  const busy =
    status === "creating" || status === "paying" || status === "verifying";
  const isCod = paymentMethod === "cod";
  const total = BOOK_PRICE_INR + (isCod ? COD_FEE_INR : 0);
  const savings =
    BOOK_MRP_INR > BOOK_PRICE_INR ? BOOK_MRP_INR - BOOK_PRICE_INR : 0;

  function goTo(next) {
    setStep(next);
    setErrorMsg("");
    setStatus("idle");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function onDetailsValid(data) {
    setDetails(data);
    goTo("checkout");
  }

  function goToSuccess(bookOrderId) {
    router.push(`/book/order/success?o=${encodeURIComponent(bookOrderId)}`);
  }

  async function placeOrder() {
    if (!details || busy) return;
    setStatus("creating");
    setErrorMsg("");

    try {
      if (!isCod && !window.Razorpay) {
        setErrorMsg(
          "The payment window could not load. Please refresh and try again.",
        );
        setStatus("idle");
        return;
      }

      const res = await fetch("/api/book/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...details,
          payment_method: paymentMethod,
          ...getStoredUTM(),
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setErrorMsg(
          json.error || "Could not place your order. Please try again.",
        );
        setStatus("idle");
        return;
      }

      // Cash on delivery: the order is already placed
     if (json.cod) {
  if (!json.bookOrderId) {
    setErrorMsg("Your order was placed, but we could not open the confirmation page. Please check your email.");
    setStatus("idle");
    return;
  }
  goToSuccess(json.bookOrderId);
  return;
}

      if (!json.orderId) {
        setErrorMsg("Could not start the payment. Please try again.");
        setStatus("idle");
        return;
      }

      trackMetaEvent("InitiateCheckout", {
        value: BOOK_PRICE_INR,
        currency: "INR",
      });
      setStatus("paying");

      const rzp = new window.Razorpay({
        key: json.keyId,
        amount: json.amount,
        currency: json.currency,
        name: "AIcuriosKids",
        description: `${BOOK_TITLE} book`,
        order_id: json.orderId,
        prefill: {
          name: json.customerName,
          email: json.email,
          contact: json.phone,
        },
        theme: { color: "#1F2A5C" },
        handler: async (response) => {
          setStatus("verifying");
          try {
            await fetch("/api/book/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                book_order_id: json.bookOrderId,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
          } catch {
            // The webhook will confirm the order; the success page waits for it
          }
          goToSuccess(json.bookOrderId);
        },
        modal: {
          ondismiss: () => setStatus((s) => (s === "paying" ? "idle" : s)),
        },
      });
      rzp.open();
    } catch {
      setErrorMsg("Something went wrong. Please try again.");
      setStatus("idle");
    }
  }


  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
      />

      {/* ---------- Step 1: details ---------- */}
      {step === "details" && (
        <form
          onSubmit={handleSubmit(onDetailsValid)}
          className="card space-y-5"
          noValidate
        >
          <input
            type="text"
            {...register("website")}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
          />

          <div className="flex items-center justify-between rounded-2xl bg-[var(--color-section)] p-4">
            <div>
              <p className="font-semibold">{BOOK_TITLE}</p>
              <p className="text-sm text-[var(--color-muted)]">
                1 copy, free shipping
              </p>
            </div>
            <p className="text-2xl font-semibold text-[var(--color-primary)]">
              {inr(BOOK_PRICE_INR)}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              id="customer_name"
              label="Full name"
              error={errors.customer_name}
            >
              <input
                id="customer_name"
                autoComplete="name"
                className={inputCls}
                {...register("customer_name")}
              />
            </Field>
            <Field id="email" label="Email" error={errors.email}>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={inputCls}
                {...register("email")}
              />
            </Field>
            <Field id="phone" label="Mobile number" error={errors.phone}>
              <input
                id="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="9876543210"
                className={inputCls}
                {...register("phone")}
              />
            </Field>
            <Field
              id="child_class"
              label="Student's class"
              error={errors.child_class}
            >
              <select
                id="child_class"
                className={inputCls}
                {...register("child_class")}
              >
                <option value="">Select class</option>
                {[4, 5, 6, 7, 8, 9].map((c) => (
                  <option key={c} value={String(c)}>
                    Class {c}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <Field id="pincode" label="Pincode" error={errors.pincode}>
              <input
                id="pincode"
                inputMode="numeric"
                maxLength={6}
                autoComplete="postal-code"
                className={inputCls}
                {...register("pincode")}
              />
            </Field>
            <Field id="city" label="City" error={errors.city}>
              <input
                id="city"
                autoComplete="address-level2"
                className={inputCls}
                {...register("city")}
              />
            </Field>
            <Field id="state" label="State" error={errors.state}>
              <select
                id="state"
                autoComplete="address-level1"
                className={inputCls}
                {...register("state")}
              >
                <option value="">Select state</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field
            id="address_line1"
            label="Address line 1"
            error={errors.address_line1}
          >
            <input
              id="address_line1"
              autoComplete="address-line1"
              placeholder="House / flat no., building, street"
              className={inputCls}
              {...register("address_line1")}
            />
          </Field>
          <Field
            id="address_line2"
            label="Address line 2"
            optional
            error={errors.address_line2}
          >
            <input
              id="address_line2"
              autoComplete="address-line2"
              placeholder="Area, colony"
              className={inputCls}
              {...register("address_line2")}
            />
          </Field>
          <Field
            id="landmark"
            label="Landmark"
            optional
            error={errors.landmark}
          >
            <input
              id="landmark"
              placeholder="Near temple, school, etc."
              className={inputCls}
              {...register("landmark")}
            />
          </Field>

          <button type="submit" className="btn-primary w-full">
            Proceed to checkout
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <p className="text-center text-xs text-[var(--color-muted)]">
            Next, you will choose how to pay: online or cash on delivery.
          </p>
        </form>
      )}

      {/* ---------- Step 2: checkout ---------- */}
      {step === "checkout" && details && (
        <div className="card space-y-6">
          <h2 className="text-xl">Checkout</h2>

          <section aria-labelledby="deliver-to">
            <div className="mb-2 flex items-center justify-between">
              <h3 id="deliver-to" className="text-base">
                Deliver to
              </h3>
              <button
                type="button"
                onClick={() => goTo("details")}
                disabled={busy}
                className="inline-flex items-center gap-1 text-sm font-medium text-[var(--color-secondary)] underline disabled:opacity-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </button>
            </div>
            <div className="rounded-2xl bg-[var(--color-section)] p-4 text-sm leading-relaxed">
              <p className="font-semibold">{details.customer_name}</p>
              <p>{details.address_line1}</p>
              {details.address_line2 && <p>{details.address_line2}</p>}
              {details.landmark && <p>Landmark: {details.landmark}</p>}
              <p>
                {details.city}, {details.state} - {details.pincode}
              </p>
              <p className="mt-1 text-[var(--color-muted)]">
                {details.phone} · {details.email}
              </p>
            </div>
          </section>

          <fieldset disabled={busy}>
            <legend className="mb-2 text-base font-semibold">
              Payment method
            </legend>
            <div className="space-y-3">
              <PaymentOption
                value="online"
                selected={!isCod}
                onChange={setPaymentMethod}
                icon={CreditCard}
                title="Pay online"
                text="UPI, cards or netbanking. Secure payment via Razorpay."
              />
              <PaymentOption
                value="cod"
                selected={isCod}
                onChange={setPaymentMethod}
                icon={Banknote}
                title="Cash on delivery"
                text={`Pay in cash when the book arrives. A ${inr(COD_FEE_INR)} convenience fee applies.`}
                badge={`+${inr(COD_FEE_INR)}`}
              />
            </div>
          </fieldset>

          <section aria-labelledby="order-summary">
            <h3 id="order-summary" className="mb-2 text-base">
              Order summary
            </h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt>{BOOK_TITLE} × 1</dt>
                <dd>{inr(BOOK_PRICE_INR)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Shipping</dt>
                <dd className="font-medium text-[var(--color-success)]">
                  FREE
                </dd>
              </div>
              {isCod && (
                <div className="flex justify-between">
                  <dt>Cash on delivery convenience fee</dt>
                  <dd>{inr(COD_FEE_INR)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-[var(--color-section)] pt-3 text-base font-semibold">
                <dt>{isCod ? "Total to pay on delivery" : "Total"}</dt>
                <dd>{inr(total)}</dd>
              </div>
            </dl>
            {savings > 0 && (
              <p className="mt-2 text-xs text-[var(--color-success)]">
                You save {inr(savings)} on the MRP of {inr(BOOK_MRP_INR)}.
              </p>
            )}
          </section>

          {errorMsg && (
            <p className="text-sm text-red-600" role="alert">
              {errorMsg}
            </p>
          )}

          <button
            type="button"
            onClick={placeOrder}
            disabled={busy}
            className="btn-primary w-full disabled:opacity-60"
          >
            {status === "creating"
              ? isCod
                ? "Placing your order…"
                : "Preparing payment…"
              : status === "paying"
                ? "Opening payment…"
                : status === "verifying"
                  ? "Confirming payment…"
                  : isCod
                    ? `Place order · Pay ${inr(total)} on delivery`
                    : `Pay ${inr(total)} securely`}
          </button>

          <p className="text-center text-xs text-[var(--color-muted)]">
            <Link href="/refund" className="underline">
              Refund policy
            </Link>
          </p>
        </div>
      )}
    </>
  );
}
