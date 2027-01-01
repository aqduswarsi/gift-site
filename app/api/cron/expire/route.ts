import { gifts, markPaid, type Gift } from "@/lib/gifts";
import { deletePhoto, orderPayments } from "@/lib/services";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const collection = await gifts();
  const now = new Date();
  const expired = collection.find({
    cleanedAt: { $exists: false },
    expiresAt: { $lte: now },
  }).sort({ expiresAt: 1 }).batchSize(50);

  const clean = async (gift: Gift) => {
    if (!gift.paidAt && gift.orderId && !gift.cleanupStartedAt) {
      const payments = await orderPayments(gift.orderId);
      const captured = payments.find(payment => payment.status === "captured");
      if (captured) {
        if (captured.order_id !== gift.orderId || captured.currency !== "INR" ||
            captured.amount !== gift.price || !captured.id ||
            !await markPaid(gift, captured.id, captured.created_at)) {
          throw new Error("Captured payment requires reconciliation");
        }
        return;
      }
      // Retry on the next run while an authorization is awaiting capture.
      if (payments.some(payment => payment.status === "authorized")) return;
    }
    const filter = {
      _id: gift._id, expiresAt: gift.expiresAt, cleanedAt: { $exists: false },
      paidAt: gift.paidAt ?? { $exists: false },
    };
    // Claim expiry before deleting assets so a late payment cannot publish a gift being cleaned.
    const claimed = await collection.updateOne(filter, { $set: { cleanupStartedAt: now } });
    if (!claimed.matchedCount) return;
    await Promise.all(gift.photos.map(({ publicId }) => deletePhoto(publicId)));
    // Only remove the upload references after Cloudinary confirms deletion.
    // A failed request leaves the record intact for the next run.
    if (!gift.paidAt) {
      await collection.deleteOne(filter);
    } else {
      await collection.updateOne(filter, {
        $set: { cleanedAt: now },
        $unset: { name: "", message: "", photos: "", slug: "", orderId: "", paymentId: "" },
      });
    }
  };

  // Stream all due records, limiting concurrent provider requests, not the daily total.
  let processed = 0;
  let failed = 0;
  const batch: Gift[] = [];
  async function flush() {
    const results = await Promise.allSettled(batch.map(clean));
    processed += results.length;
    failed += results.filter(result => result.status === "rejected").length;
    batch.length = 0;
  }
  for await (const gift of expired) {
    batch.push(gift);
    if (batch.length === 10) await flush();
  }
  if (batch.length) await flush();
  return Response.json({ processed, failed }, { status: failed ? 503 : 200 });
}
