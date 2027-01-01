import { priceInPaise, resolveCategory, termsVersion } from "@/lib/catalog";
import { gifts, markPaid, publicPath } from "@/lib/gifts";
import { checkoutKey, fetchPayment, verifySignature } from "@/lib/services";

type Context = { params: Promise<{ token: string }> };

async function findCheckout(context: Context) {
  const { token } = await context.params;
  if (!/^[\w-]{32}$/.test(token)) return null;
  return (await gifts()).findOne({ _id: token, expiresAt: { $gt: new Date() }, orderId: { $exists: true } });
}

export async function GET(_req: Request, context: Context) {
  const gift = await findCheckout(context);
  if (!gift) return Response.json({ error: "This checkout has expired." }, { status: 404 });
  const category = resolveCategory(gift.category);
  if (!category) return Response.json({ error: "Template unavailable." }, { status: 404 });
  if (!gift.paidAt && (gift.price !== priceInPaise(category) || !gift.photos.length ||
      gift.termsVersion !== termsVersion || !gift.termsAcceptedAt)) {
    return Response.json({ category, restart: true });
  }
  return Response.json(gift.paidAt ? { path: publicPath(gift), category } : {
    category, expiresAt: gift.expiresAt, key: checkoutKey(), token: gift._id, orderId: gift.orderId, amount: gift.price,
  });
}

export async function POST(req: Request, context: Context) {
  const gift = await findCheckout(context);
  if (!gift) return Response.json({ error: "This checkout has expired." }, { status: 404 });
  if (gift.paidAt) return Response.json({ path: publicPath(gift) });

  const data = await req.json().catch(() => null);
  const paymentId = data?.razorpay_payment_id;
  if (typeof paymentId !== "string" || !/^pay_[a-z0-9]+$/i.test(paymentId) ||
      data?.razorpay_order_id !== gift.orderId ||
      !verifySignature(`${gift.orderId}|${paymentId}`, data?.razorpay_signature, process.env.RAZORPAY_KEY_SECRET)) {
    return Response.json({ error: "Payment confirmation could not be verified." }, { status: 400 });
  }

  try {
    const payment = await fetchPayment(paymentId);
    if (payment.id === paymentId && payment.order_id === gift.orderId && payment.amount === gift.price &&
        payment.currency === "INR" && payment.status === "captured" &&
        await markPaid(gift, payment.id, payment.created_at)) {
      return Response.json({ path: publicPath(gift) });
    }
  } catch (error) {
    console.error("Razorpay confirmation pending", error instanceof Error ? error.message : "Unknown error");
  }
  return Response.json({ pending: true }, { status: 202 });
}
