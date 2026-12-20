import { NextResponse, after } from "next/server";
import { bookOrderSchema } from "@/lib/bookValidations";
import { BOOK_PRICE_INR, COD_FEE_INR, formatOrderNo } from "@/lib/book";
import { getServiceSupabase } from "@/lib/supabase";
import { createRazorpayOrder, getRazorpayCredentials } from "@/lib/razorpay";
import { sendBookEmails } from "@/lib/bookOrders";

export async function POST(req) {
  try {
    const body = await req.json();

    if (body?.website) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 }); // honeypot
    }

    const parsed = bookOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check the form and try again." },
        { status: 400 },
      );
    }
    const data = parsed.data;
    const phone = `+91${data.phone.replace(/\D/g, "").slice(-10)}`;

    // Amounts are decided here, never by the browser
    const isCod = data.payment_method === "cod";
    const codFee = isCod ? COD_FEE_INR : 0;
    const total = BOOK_PRICE_INR + codFee;

    const supabase = getServiceSupabase();

    // Cheap abuse guard: at most 2 live COD orders per phone number per day
    if (isCod) {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { count } = await supabase
        .from("book_orders")
        .select("id", { count: "exact", head: true })
        .eq("phone", phone)
        .eq("payment_method", "cod")
        .neq("status", "cancelled")
        .gte("created_at", since);
      if ((count || 0) >= 2) {
        return NextResponse.json(
          {
            error:
              "You already have cash-on-delivery orders in progress. Please pay online or contact us.",
          },
          { status: 429 },
        );
      }
    }

    const { data: order, error: insertErr } = await supabase
      .from("book_orders")
      .insert({
        customer_name: data.customer_name,
        email: data.email,
        phone,
        child_class: Number(data.child_class),
        pincode: data.pincode,
        city: data.city,
        state: data.state,
        address_line1: data.address_line1,
        address_line2: data.address_line2 || null,
        landmark: data.landmark || null,
        amount_inr: total,
        payment_method: data.payment_method,
        cod_fee_inr: codFee,
        status: isCod ? "cod" : "pending",
        utm_source: data.utm_source || null,
        utm_medium: data.utm_medium || null,
        utm_campaign: data.utm_campaign || null,
      })
      .select("*")
      .single();

    if (insertErr || !order) {
      console.error("book_orders insert failed:", insertErr);
      return NextResponse.json(
        { error: "Could not create your order." },
        { status: 500 },
      );
    }

    // Cash on delivery: no payment gateway, the order is placed straight away
    if (isCod) {
      after(() => sendBookEmails(order));
      return NextResponse.json({
        cod: true,
        bookOrderId: order.id,
        orderNo: formatOrderNo(order.order_no),
        total,
      });
    }

    // Online payment
    const rzp = await createRazorpayOrder({
      amountInPaise: total * 100,
      receipt: `book_${order.order_no}`,
      notes: { type: "book", book_order_id: order.id },
    });

    const { error: linkErr } = await supabase
      .from("book_orders")
      .update({ razorpay_order_id: rzp.id })
      .eq("id", order.id);

    if (linkErr) {
      console.error("Linking Razorpay order failed:", linkErr);
      return NextResponse.json(
        { error: "Could not create your order." },
        { status: 500 },
      );
    }

    const { keyId } = getRazorpayCredentials();

    return NextResponse.json({
      orderId: rzp.id,
      amount: rzp.amount,
      currency: rzp.currency,
      keyId,
      bookOrderId: order.id,
      customerName: data.customer_name,
      email: data.email,
      phone,
    });
  } catch (e) {
    console.error("book create-order error:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
