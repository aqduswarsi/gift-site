import { db } from "./db";
import { day, legacyPhoto, resolveCategory, type Category } from "./catalog";

export const giftDays = 90;

type Photo = { publicId: string; url?: string; bytes?: number };

export type Gift = {
  _id: string;
  slug: string;
  category: Category | typeof legacyPhoto;
  // Only older orders carry a plan. Preserve their original entitlement on late capture.
  plan?: "short" | "medium" | "long";
  termsVersion?: string;
  termsAcceptedAt?: Date;
  price: number;
  name: string;
  message: string;
  photos: Photo[];
  createdAt: Date;
  expiresAt: Date;
  orderId?: string;
  paymentId?: string;
  paidAt?: Date;
  cleanupStartedAt?: Date;
  cleanedAt?: Date;
};

export async function gifts() {
  return (await db()).collection<Gift>("giftly_gifts");
}

export async function findPublicGift(category: Category, slug: string) {
  if (!/^[\w-]{14}$/.test(slug)) return null;
  return (await gifts()).findOne({
    category: category === "her-photo" ? { $in: [category, legacyPhoto] } : category,
    slug, paidAt: { $exists: true }, expiresAt: { $gt: new Date() },
  });
}

export function publicPath(gift: Gift) {
  return `/${resolveCategory(gift.category) ?? gift.category}/${gift.slug}`;
}

export async function markPaid(gift: Gift, paymentId: string, paymentCreated: number) {
  if (gift.paidAt) return gift.paymentId === paymentId;
  if (!Number.isSafeInteger(paymentCreated) || paymentCreated * 1000 >= gift.expiresAt.getTime()) {
    return false;
  }
  const now = new Date();
  const days = gift.plan === "long" ? 365 : gift.plan === "short" ? 30 : giftDays;
  const collection = await gifts();
  const result = await collection.updateOne(
    { _id: gift._id, paidAt: { $exists: false }, cleanupStartedAt: { $exists: false }, expiresAt: gift.expiresAt },
    { $set: { paidAt: now, paymentId, expiresAt: new Date(now.getTime() + days * day) } },
  );
  return result.modifiedCount === 1 || Boolean(await collection.findOne({ _id: gift._id, paymentId }));
}
