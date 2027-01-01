import { nanoid } from "nanoid";
import { unpaidMinutes, priceInPaise, isCategory, maxPhotoBytes, maxPhotos, termsVersion } from "@/lib/catalog";
import { gifts, type Gift } from "@/lib/gifts";
import { checkoutKey, createOrder, uploadPhoto } from "@/lib/services";

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const category = form?.get("category");
  const name = form?.get("name");
  const message = form?.get("message");
  if (!form || !isCategory(category) || typeof name !== "string" ||
      !name.trim() || name.trim().length > 40 || typeof message !== "string" ||
      !message.trim() || message.trim().length > 600) {
    return Response.json({ error: "Check the template, name and message." }, { status: 400 });
  }

  if (form.has("plan") || form.has("price") || form.has("amount")) {
    return Response.json({ error: "Refresh the editor to use the current checkout." }, { status: 400 });
  }
  if (form.get("termsAccepted") !== termsVersion) {
    return Response.json({ error: "Please accept the current Terms and Conditions." }, { status: 400 });
  }
  const files = form.getAll("photos");
  if (!files.length) {
    return Response.json({ error: "Add a photo to make your gift." }, { status: 400 });
  }
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (files.length > maxPhotos || !files.every((file): file is File =>
    file instanceof File && file.size > 0 && file.size <= maxPhotoBytes && allowedTypes.includes(file.type)
  )) {
    return Response.json({ error: "Choose one JPG, PNG, or WebP photo up to 400 KB." }, { status: 400 });
  }

  try {
    const key = checkoutKey();
    const slug = nanoid(14);
    const now = new Date();
    const lifetime = unpaidMinutes * 60_000;
    const gift: Gift = {
      _id: nanoid(32), slug, category, name: name.trim(), message: message.trim(),
      price: priceInPaise(category), termsVersion, termsAcceptedAt: now,
      photos: files.map((_, index) => ({ publicId: `giftly/${slug}/${index + 1}` })),
      createdAt: now, expiresAt: new Date(now.getTime() + lifetime),
    };

    const collection = await gifts();
    await collection.insertOne(gift);
    const photos = await Promise.all(files.map((file, index) => uploadPhoto(file, gift.photos[index].publicId)));
    // The initial deadline also covers incomplete uploads. Start the checkout
    // window from successful upload, independent of time spent in the editor.
    const expiresAt = new Date(Date.now() + lifetime);
    await collection.updateOne({ _id: gift._id }, { $set: { photos, expiresAt } });
    const order = await createOrder(gift.price, gift.slug);
    if (!order.id || order.amount !== gift.price || order.currency !== "INR") {
      throw new Error("Unexpected Razorpay order");
    }
    await collection.updateOne({ _id: gift._id }, { $set: { orderId: order.id } });
    return Response.json({ token: gift._id, expiresAt, key, orderId: order.id, amount: gift.price }, { status: 201 });
  } catch (error) {
    console.error("Could not prepare Giftly checkout", error instanceof Error ? error.message : "Unknown error");
    return Response.json({ error: "Checkout is temporarily unavailable. Your preview is still here." }, { status: 503 });
  }
}
