import { gifts, markPaid } from "@/lib/gifts";
import { verifySignature, type Payment } from "@/lib/services";

export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("x-razorpay-signature"), process.env.RAZORPAY_WEBHOOK_SECRET)) {
    return Response.json({ error: "Invalid signature." }, { status: 401 });
  }

  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid event." }, { status: 400 });
  }

  const payment: Payment | undefined = event?.payload?.payment?.entity;
  if (event?.event === "payment.captured" && payment?.status === "captured" &&
      typeof payment.id === "string" && typeof payment.order_id === "string" && payment.currency === "INR") {
    const gift = await (await gifts()).findOne({ orderId: payment.order_id, price: payment.amount });
    if (gift) await markPaid(gift, payment.id, payment.created_at);
  }
  return Response.json({ received: true });
}
