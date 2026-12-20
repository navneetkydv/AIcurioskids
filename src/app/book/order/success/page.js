import Link from "next/link";
import { redirect } from "next/navigation";
import { Ban, Check, Clock } from "lucide-react";
import { getServiceSupabase } from "@/lib/supabase";
import { formatOrderNo } from "@/lib/book";
import OrderStatusRefresher from "@/components/OrderStatusRefresher";
import PurchaseEvent from "@/components/PurchaseEvent";
import OrderSuccessActions from "@/components/OrderSuccessActions";

export const metadata = {
  title: "Order status",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const inr = (n) => `₹${n.toLocaleString("en-IN")}`;

const PLACED = {
  online: ["paid", "shipped", "delivered", "returned"],
  cod: ["cod", "shipped", "delivered", "returned"],
};

function maskEmail(email = "") {
  const [user, domain] = email.split("@");
  if (!user || !domain) return "your email";
  return `${user[0]}${"*".repeat(Math.max(2, user.length - 1))}@${domain}`;
}

function Shell({ children }) {
  return (
    <section className="py-10 md:py-16">
      <div className="mx-auto w-full max-w-xl px-4">{children}</div>
    </section>
  );
}

export default async function BookOrderSuccessPage({ searchParams }) {
  const { o } = await searchParams;
  if (!o || !UUID_RE.test(o)) redirect("/book/order");

  const { data: order } = await getServiceSupabase()
    .from("book_orders")
    .select(
      "id, order_no, status, payment_method, amount_inr, email, city, state, pincode",
    )
    .eq("id", o)
    .maybeSingle();

  if (!order) redirect("/book/order");

  const isCod = order.payment_method === "cod";
  const placed = PLACED[isCod ? "cod" : "online"].includes(order.status);
  const orderNo = formatOrderNo(order.order_no);

  /* Cancelled */
  if (order.status === "cancelled") {
    return (
      <Shell>
        <div className="card text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
            <Ban className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mb-2 text-2xl">This order was cancelled</h1>
          <p className="prose-muted mb-6">
            Order {orderNo}. You can place a new order any time.
          </p>
          <Link href="/book/order" className="btn-primary">
            Order again
          </Link>
        </div>
      </Shell>
    );
  }

  /* Online payment not confirmed yet */
  if (!placed) {
    return (
      <Shell>
        <div className="card text-center" role="status">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-accent)]/20 text-[var(--color-primary)]">
            <Clock className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mb-2 text-2xl">Confirming your payment…</h1>
          <p className="mb-1">Order {orderNo}</p>
          <p className="prose-muted mb-4">
            If your payment went through, this page will update on its own and
            we will email you a confirmation. Please do not pay again.
          </p>
          <OrderStatusRefresher />
          <p className="mt-6 text-sm text-[var(--color-muted)]">
            Did you leave the payment window without paying?{" "}
            <Link href="/book/order" className="underline">
              Start a new order
            </Link>
          </p>
        </div>
      </Shell>
    );
  }

  /* Placed / confirmed */
  return (
    <Shell>
      <PurchaseEvent orderId={order.id} value={order.amount_inr} />

      <div className="card text-center" role="status">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-success)]/15 text-[var(--color-success)]">
          <Check className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mb-2 text-2xl">
          {isCod ? "Order placed!" : "Order confirmed!"}
        </h1>
        <p className="mb-1">
          Your order number is <strong>{orderNo}</strong>.
        </p>
        {isCod && (
          <p className="mb-1 font-medium">
            Please keep <b>{inr(order.amount_inr)}</b> ready to pay in cash on
            delivery.
          </p>
        )}
        <p className="prose-muted mb-6">
          We have sent a confirmation to {maskEmail(order.email)}. Your book
          will be delivered to {order.city}, {order.state} - {order.pincode}.
        </p>

        <ol className="mb-6 space-y-2 rounded-2xl bg-[var(--color-section)] p-4 text-left text-sm">
          <li>1. Check your email for the order confirmation.</li>
          {isCod && (
            <li>
              2. We may call or message you on WhatsApp to confirm your address.
            </li>
          )}
          <li>
            {isCod ? "3" : "2"}. We will email you a tracking ID when the book
            ships.
          </li>
        </ol>
      <div className="mx-auto flex w-full flex-col gap-3">
  <OrderSuccessActions
    orderId={order.id}
    orderNo={orderNo}
    isCod={isCod}
  />

  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
    <Link href="/" className="btn-secondary w-full text-center">
      Back to home
    </Link>
    <Link href="/course" className="btn-secondary w-full text-center">
      Explore the live course
    </Link>
  </div>
</div>
      </div>
    </Shell>
  );
}
