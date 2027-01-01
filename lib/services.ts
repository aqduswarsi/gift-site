import { createHmac, timingSafeEqual } from "node:crypto";

async function providerJson<T>(url: string, credentials: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Authorization", `Basic ${Buffer.from(credentials).toString("base64")}`);
  const response = await fetch(url, { ...init, headers, cache: "no-store", signal: AbortSignal.timeout(12_000) });
  if (!response.ok) throw new Error(`Provider request failed (HTTP ${response.status})`);
  return response.json() as Promise<T>;
}

export function checkoutKey() {
  const key = process.env.RAZORPAY_KEY_ID;
  if (!key || !process.env.RAZORPAY_KEY_SECRET || !process.env.RAZORPAY_WEBHOOK_SECRET) {
    throw new Error("Razorpay configuration missing");
  }
  return key;
}

function razorpay<T>(path: string, init?: RequestInit) {
  return providerJson<T>(
    `https://api.razorpay.com/v1/${path}`,
    `${checkoutKey()}:${process.env.RAZORPAY_KEY_SECRET}`,
    init,
  );
}

export function createOrder(amount: number, receipt: string) {
  return razorpay<{ id: string; amount: number; currency: string }>("orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount, currency: "INR", receipt, partial_payment: false }),
  });
}

export type Payment = {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  created_at: number;
};

// Reconcile a delayed capture notification before discarding an expired draft.
export async function orderPayments(orderId: string) {
  const result = await razorpay<{ items: Payment[] }>(`orders/${encodeURIComponent(orderId)}/payments`);
  if (!Array.isArray(result.items)) throw new Error("Missing order payment status");
  return result.items;
}

export function fetchPayment(id: string) {
  return razorpay<Payment>(`payments/${encodeURIComponent(id)}`);
}

export function verifySignature(payload: string, signature: unknown, secret?: string) {
  if (!secret || typeof signature !== "string" || !/^[0-9a-f]{64}$/i.test(signature)) return false;
  return timingSafeEqual(createHmac("sha256", secret).update(payload).digest(), Buffer.from(signature, "hex"));
}

function cloudinary<T>(action: "upload" | "destroy", body: FormData) {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) throw new Error("Cloudinary server credentials missing");
  return providerJson<T>(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/image/${action}`,
    `${key}:${secret}`,
    { method: "POST", body },
  );
}

export async function uploadPhoto(file: File, publicId: string) {
  const data = new FormData();
  data.set("file", file);
  data.set("public_id", publicId);
  data.set("overwrite", "false");
  data.set("allowed_formats", "jpg,jpeg,png,webp");
  const result = await cloudinary<{ public_id: string; secure_url: string; bytes: number }>("upload", data);
  if (result.public_id !== publicId || !result.secure_url) throw new Error("Unexpected Cloudinary response");
  return { publicId, url: result.secure_url, bytes: result.bytes };
}

export async function deletePhoto(publicId: string) {
  const data = new FormData();
  data.set("public_id", publicId);
  data.set("invalidate", "true");
  const { result } = await cloudinary<{ result: string }>("destroy", data);
  if (result !== "ok" && result !== "not found") throw new Error("Cloudinary deletion failed");
}
