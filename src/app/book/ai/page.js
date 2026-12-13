import Link from "next/link";
import {
  BOOK_TITLE,
  BOOK_PRICE_INR,
  BOOK_MRP_INR,
  BOOK_OFFER_LABEL,
} from "@/lib/book";
import {
  gallery,
  stats,
  learnings,
  specs,
  policies,
  faqs,
  RETURN_DAYS,
} from "@/lib/bookProduct";
import ProductGallery from "@/components/book/ProductGallery";
import StickyBuyBar from "@/components/book/StickyBuyBar";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://example.com";
const amazonUrl = process.env.NEXT_PUBLIC_AMAZON_URL;

const inr = (n) => `₹${n.toLocaleString("en-IN")}`;
const hasDiscount = BOOK_MRP_INR > BOOK_PRICE_INR;
const savings = BOOK_MRP_INR - BOOK_PRICE_INR;
const pct = hasDiscount ? Math.round((savings / BOOK_MRP_INR) * 100) : 0;
const badge = hasDiscount
  ? `${BOOK_OFFER_LABEL ? `${BOOK_OFFER_LABEL} · ` : ""}${pct}% off`
  : BOOK_OFFER_LABEL;

const firstImage = gallery.find((g) => g.type === "image");

export const metadata = {
  title: `${BOOK_TITLE} – Book for Class 4–9`,
  description:
    "Beginner-friendly AI workbook for Class 4–9. 8 chapters, 40+ hands-on activities, no coding. Free shipping across India.",
  openGraph: firstImage ? { images: [{ url: firstImage.src }] } : undefined,
};

const trust = [
  { icon: "truck", title: "Free shipping", text: "Across India" },
  { icon: "clock", title: "4–5 day delivery", text: "Typical, after dispatch" },
  {
    icon: "return",
    title: "Easy returns",
    text: `${RETURN_DAYS}-day replace or refund`,
  },
  { icon: "shield", title: "Secure payment", text: "UPI, cards, netbanking" },
];

function Icon({ name, className = "h-5 w-5" }) {
  const p = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };
  if (name === "truck")
    return (
      <svg {...p}>
        <path d="M3 6h11v10H3z" />
        <path d="M14 9h4l3 3.5V16h-7z" />
        <circle cx="7.5" cy="17.5" r="1.8" />
        <circle cx="17.5" cy="17.5" r="1.8" />
      </svg>
    );
  if (name === "clock")
    return (
      <svg {...p}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    );
  if (name === "return")
    return (
      <svg {...p}>
        <path d="M3 12a9 9 0 103-6.7" />
        <path d="M3 4v5h5" />
      </svg>
    );
  if (name === "shield")
    return (
      <svg {...p}>
        <path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    );
  return (
    <svg {...p}>
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}

function Accordion({ title, children }) {
  return (
    <details className="group rounded-2xl border border-[var(--color-section)] bg-white p-5 open:shadow-[var(--shadow-soft)]">
      <summary className="flex cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <span
          className="ml-4 text-xl transition-transform group-open:rotate-45"
          aria-hidden="true"
        >
          +
        </span>
      </summary>
      <div className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
        {children}
      </div>
    </details>
  );
}

export default function BookPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: BOOK_TITLE,
    description:
      "Beginner-friendly AI workbook for Class 4–9 students with 8 chapters and 40+ hands-on activities.",
    image: gallery
      .filter((g) => g.type === "image")
      .map((g) => `${siteUrl}${g.src}`),
    brand: { "@type": "Brand", name: "AIcuriosKids" },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/book`,
      priceCurrency: "INR",
      price: String(BOOK_PRICE_INR),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  const visibleSpecs = specs.filter(([, v]) => v);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Product */}
      <section className="py-5 md:py-12">
        <div className="container-wide">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 hidden text-sm text-[var(--color-muted)] sm:block"
          >
            <Link href="/" className="hover:underline">
              Home
            </Link>{" "}
            <span aria-hidden="true">/</span> The Book
          </nav>

          <div className="grid grid-cols-1 gap-y-6 lg:grid-cols-2 lg:grid-rows-[auto_auto_1fr] lg:gap-x-14 lg:gap-y-6">
            {/* 1. Title and price: first on phones, right column on desktop */}
            {/* 2. Gallery */}
            <div ><h1 className="mt-3 text-2xl sm:text-3xl md:text-4xl">
                {BOOK_TITLE}
              </h1>
              <p className="prose-muted mt-2 text-[15px] sm:text-base">
                The beginner-friendly AI workbook for Class 4–9. Learn how AI
                works, ask better questions and use it safely, with 40+ hands-on
                activities and no coding.
              </p></div>  
            <div className="min-w-0 lg:sticky lg:top-24 lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:self-start">
              <ProductGallery items={gallery} />
            </div>
            <div className="min-w-0 lg:col-start-2 lg:row-start-1">
              {badge && (
                <span className="inline-block rounded-full bg-[var(--color-accent)]/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)]">
                  {badge}
                </span>
              )}
            

              <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-1">
                <p className="font-[family-name:var(--font-heading)] text-3xl font-semibold text-[var(--color-primary)] sm:text-4xl">
                  {inr(BOOK_PRICE_INR)}
                </p>
                {hasDiscount && (
                  <>
                    <p className="pb-1 text-lg text-[var(--color-muted)]">
                      <span className="sr-only">M.R.P. </span>
                      <s>{inr(BOOK_MRP_INR)}</s>
                    </p>
                    <p className="pb-1 text-sm font-semibold text-[var(--color-success)]">
                      You save {inr(savings)} ({pct}%)
                    </p>
                  </>
                )}
              </div>
              <p className="mt-1 text-sm text-[var(--color-muted)]">
                Free shipping included. Delivered in 4–5 working days.
              </p>
            </div>

            {/* 3. Buttons, trust badges, course note */}
            <div
              id="buy-actions"
              className="min-w-0 lg:col-start-2 lg:row-start-2"
            >
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/book/order"
                  className="btn-primary flex-1 text-center"
                >
                  Order now · {inr(BOOK_PRICE_INR)}
                </Link>
                {amazonUrl && (
                  <a
                    href={amazonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary flex-1 text-center"
                  >
                    Buy on Amazon
                  </a>
                )}
              </div>

              <ul className="mt-6 grid grid-cols-2 gap-3">
                {trust.map((t) => (
                  <li
                    key={t.title}
                    className="flex items-start gap-2.5 rounded-2xl border border-[var(--color-section)] bg-white p-3"
                  >
                    <span className="mt-0.5 shrink-0 text-[var(--color-secondary)]">
                      <Icon name={t.icon} className="h-5 w-5 sm:h-6 sm:w-6" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">
                        {t.title}
                      </span>
                      <span className="block text-xs text-[var(--color-muted)]">
                        {t.text}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 rounded-2xl bg-[var(--color-section)] p-4 text-sm">
                <p>
                  <strong>Want live guidance too?</strong> The book comes{" "}
                  <strong>free</strong> with our 4-week live course.{" "}
                  <Link
                    href="/course"
                    className="font-semibold text-[var(--color-secondary)] underline"
                  >
                    Explore the course →
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* At a glance */}
      <section className="section-tint py-10 md:py-14">
        <div className="container-wide">
          <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="card text-center">
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-[family-name:var(--font-heading)] text-3xl font-semibold text-[var(--color-primary)]">
                  {s.value}
                </dd>
                <p
                  className="mt-1 text-sm text-[var(--color-muted)]"
                  aria-hidden="true"
                >
                  {s.label}
                </p>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* What's inside */}
      <section className="py-12 md:py-16">
        <div className="container-wide max-w-3xl">
          <h2 className="mb-6 text-2xl md:text-3xl">
            What your child will learn
          </h2>
          <ul className="space-y-3">
            {learnings.map((l) => (
              <li key={l} className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-success)]/15 text-[var(--color-success)]">
                  <Icon name="check" className="h-3.5 w-3.5" />
                </span>
                <span>{l}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Delivery, returns, specs */}
      <section className="section-tint py-12 md:py-16">
        <div className="container-wide grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="mb-5 text-2xl">Delivery, returns and refunds</h2>
            <div className="space-y-3">
              {policies.map((p, i) => (
                <Accordion key={p.title} title={p.title}>
                  {p.body}
                  {i === policies.length - 1 && (
                    <>
                      {" "}
                      <Link href="/refund" className="underline">
                        Read the full policy
                      </Link>
                      .
                    </>
                  )}
                </Accordion>
              ))}
            </div>
          </div>

          {visibleSpecs.length > 0 && (
            <div>
              <h2 className="mb-5 text-2xl">Product details</h2>
              <dl className="card divide-y divide-[var(--color-section)] !p-0">
                {visibleSpecs.map(([k, v]) => (
                  <div
                    key={k}
                    className="flex justify-between gap-4 px-5 py-3 text-sm"
                  >
                    <dt className="text-[var(--color-muted)]">{k}</dt>
                    <dd className="text-right font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="py-12 md:py-16">
        <div className="container-wide max-w-3xl">
          <h2 className="mb-6 text-2xl md:text-3xl">Questions parents ask</h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <Accordion key={f.q} title={f.q}>
                {f.a}
              </Accordion>
            ))}
          </div>
        </div>
      </section>

      {/* Final call to action */}
      <section className="bg-[var(--color-section)] py-4 text-white md:py-20">
        <div className="container-wide text-center">
          <h2 className="mb-3 text-2xl text-black md:text-3xl">
            Give your child a head start with AI
          </h2>
          <p className="mx-auto mb-6 max-w-xl text-black/85">
            {hasDiscount ? (
              <>
                {BOOK_OFFER_LABEL || "Offer"}:{" "}
                <strong className="text-black">{inr(BOOK_PRICE_INR)}</strong>{" "}
                <s className="text-black/60">{inr(BOOK_MRP_INR)}</s>. Free
                shipping across India.
              </>
            ) : (
              <>Only {inr(BOOK_PRICE_INR)}, with free shipping across India.</>
            )}
          </p>
          <Link href="/book/order" className="btn-primary">
            Order now
          </Link>
        </div>
      </section>
      {/* Final call to action: add an id and room for the buy bar on phones */}
      {/* <section id="final-cta" className="bg-[var(--color-primary)] pb-28 pt-14 text-white md:py-20"></section> */}
      <StickyBuyBar
        hideWhenVisible={["buy-actions", "final-cta"]}
        price={inr(BOOK_PRICE_INR)}
      />
    </>
  );
}
