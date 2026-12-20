export const STATUSES = ["pending", "paid", "cod", "shipped", "delivered", "returned", "cancelled"];

export const STATUS_LABELS = {
  pending: "Awaiting payment",
  paid: "Paid – to ship",
  cod: "COD – to ship",
  shipped: "Shipped",
  delivered: "Delivered",
  returned: "Returned (RTO)",
  cancelled: "Cancelled",
};

// Where an order may go next. "pending -> paid" is absent on purpose: only Razorpay confirms payment.
export function nextStatuses(order) {
  const ready = order.payment_method === "cod" ? "cod" : "paid";
  switch (order.status) {
    case "pending":
      return ["cancelled"];
    case "paid":
    case "cod":
      return ["shipped", "cancelled"];
    case "shipped":
      return ["delivered", "returned", ready]; // last one undoes an accidental "shipped"
    case "delivered":
    case "returned":
      return ["shipped"]; // undo
    default:
      return [];
  }
}