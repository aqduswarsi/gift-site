"use server";

import { db } from "@/lib/db";
import { isTopic, topics } from "./topics";

export async function submitRequest(_previous: {sent: boolean; error: string}, form: FormData) {
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const topic = form.get("topic");
  const giftLink = String(form.get("giftLink") ?? "").trim();
  const details = String(form.get("details") ?? "").trim();
  if (!isTopic(topic) || !name || name.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
      details.length < 5 || details.length > 1200) {
    return { sent: false, error: "Check your name, email and topic. Enter a message of at least five characters." };
  }
  if (giftLink) {
    try {
      const url = new URL(giftLink);
      if (giftLink.length > 2048 || !["http:", "https:"].includes(url.protocol) || url.username || url.password) {
        return { sent: false, error: "Enter the full gift link, starting with http:// or https://." };
      }
    } catch {
      return { sent: false, error: "Check your gift link or leave it blank." };
    }
  }
  try {
    const inbox = (await db()).collection("giftly_support");
    if (await inbox.findOne({ email, createdAt: { $gt: new Date(Date.now() - 60000) } })) {
      return { sent: false, error: "Please wait a minute before sending another request." };
    }
    await inbox.insertOne({ name, email, topic: topics[topic], giftLink, details, createdAt: new Date() });
    return { sent: true, error: "" };
  } catch {
    return { sent: false, error: "We couldn’t save your message. Please try again." };
  }
}
