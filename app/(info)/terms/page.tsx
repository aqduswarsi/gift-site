import Link from "next/link";
import { termsVersion, unpaidMinutes } from "@/lib/catalog";
import { giftDays } from "@/lib/gifts";

export const metadata = { title: "Terms and Conditions" };

export default function Terms() {
  return <>
    <h1>Terms and Conditions</h1>
    <p><small>Last updated <time dateTime={termsVersion.slice(0, 10)}>1 January 2027</time></small></p>
    <p>These terms apply when you create, purchase, share or open a gifutori gift. Please read them before accepting and paying.</p>
    <h2>Creating a gift</h2>
    <p>Choose a template, enter the recipient’s name and your message, and add one photo. You can change the design and preview it for free. Make sure you’re happy with the spelling, photo and framing before you pay. Published gifts can’t be edited.</p>
    <p>If you’re under 18, ask a parent or guardian to create the gift and complete the purchase with you. Use a payment method you’re authorised to use.</p>
    <h2>Permission to use photos and words</h2>
    <p>You keep your rights to your content. By uploading it, you give gifutori permission to process, store, animate and display it to deliver your gift. You confirm you have the rights to use the content and permission from the people shown. For children, obtain permission from a parent or guardian.</p>
    <p>Keep gifts respectful. Don’t use the service to harass, impersonate or mislead someone, share intimate or sensitive material without consent, infringe rights or distribute unlawful content. We may disable a gift to address misuse or a valid removal request.</p>
    <h2>Payment and delivery</h2>
    <p>The <Link href="/pricing">price of your chosen template</Link> is shown before checkout. Razorpay processes the one-time payment in Indian rupees. There’s no subscription or automatic renewal. The shareable link appears in the editor once payment is confirmed. Copy and save it before leaving the page. We don’t send a physical item or automatically email the link.</p>
    <p>If confirmation is pending, use “Check payment status” before paying again. Our <Link href="/refunds">refund and cancellation policy</Link> explains how to report duplicate charges or missing gifts.</p>
    <h2>Sharing and expiry</h2>
    <p>Your gift link stays active for {giftDays} days from payment confirmation, even if the recipient opens it later. Anyone with the link can view and forward the gift. Share it only with people you trust and keep a copy of your photo and message.</p>
    <p>After expiry, scheduled cleanup deletes the hosted images and clears the recipient’s name, message, photo references and share link from our database. Unpaid checkouts expire {unpaidMinutes} minutes after the photo uploads. Cleanup runs once a day. Failed deletions are retried on subsequent runs. Pending payment confirmation can delay cleanup. Previously saved copies and cached files may remain outside our control. See our <Link href="/privacy">privacy policy</Link> for more on data handling.</p>
    <h2>Using the site</h2>
    <p>You can share your gift for personal use. Rights to the templates, software and artwork remain with their respective owners. Don’t resell the service, interfere with it or access other people’s gifts without permission.</p>
    <p>Animation quality varies across devices and browsers. Some interactive features need WebGL. Network or provider outages can interrupt access. Please <Link href="/contact?topic=gift">tell us</Link> if your gift doesn’t work. Nothing here limits rights you have under applicable law.</p>
    <h2>Changes and questions</h2>
    <p>We’ll date new versions of these terms. The terms you accept at checkout apply to that purchase. For help with an order or a photo removal request, <Link href="/contact">contact gifutori</Link>.</p>
  </>;
}
