import { unpaidMinutes } from "@/lib/catalog";
import Link from "next/link";
export const metadata = { title: "Privacy policy" };
export default function Privacy() {
  return <>
    <p className="eyebrow">YOUR INFORMATION</p>
    <h1>Privacy policy</h1>
    <p>Your photos and words are personal. Here’s what happens to them from the first preview to the end of a gift’s life.</p>
    <h2>While you preview</h2>
    <p>The editor draws your preview in your browser. Selected photos stay on your device until you start checkout. Closing the page can discard your edits.</p>
    <h2>At checkout</h2>
    <p>When you press Pay, we upload the selected photo to Cloudinary and store the gift details, image references, order status and your acceptance of the terms in MongoDB. Your browser keeps a session token to check payment status. Razorpay handles payment details. Please don’t enter card numbers, PINs or verification codes into your gift or a support request.</p>
    <h2>Who can view the gift?</h2>
    <p>The link doesn’t require a password. Anyone with it can see the gift and may save or forward it. Direct image addresses may also be accessible. We ask search engines not to index gift pages. That doesn’t guarantee secrecy.</p>
    <h2>How long we keep information</h2>
    <p>The access period is in our <Link href="/terms">Terms and Conditions</Link>. Unpaid checkouts expire {unpaidMinutes} minutes after upload. Once we confirm there is no payment pending, the next daily cleanup deletes the photo from Cloudinary and removes the unpaid draft from MongoDB. Failed deletions are retried. After the hosted photos are removed, we clear the gift content and sharing details. We retain limited sales and consent records. Payment providers may keep their own transaction records.</p>
    <p>If you contact us, we use your name, email, topic, message and any gift link you provide to handle your request. For access, correction, removal or a concern about a photo, <Link href="/contact?topic=privacy">send a privacy request</Link>. We may need to check that the request is yours.</p>
  </>;
}
