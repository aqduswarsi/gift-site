import Link from "next/link";

export const metadata = { title: "Refund and cancellation policy" };

export default function Refunds() {
  return <>
    <h1>Refund and cancellation policy</h1>
    <p><small>Last updated <time dateTime="2027-01-01">1 January 2027</time></small></p>
    <p>Your gift goes live as soon as we confirm payment. You can preview it for free, so check the name, message and photo before you pay.</p>

    <h2>Once your gift is live</h2>
    <p>Published gifts are final and can’t be edited. We don’t issue refunds for a change of mind, a typing mistake or a gift the recipient didn’t open.</p>

    <h2>When we issue a refund</h2>
    <ul>
      <li>You paid, but your gift didn’t go live and we couldn’t fix it within 3 days of your report.</li>
      <li>You were charged twice for the same gift. We refund the duplicate charge.</li>
      <li>Your payment failed but money left your account. The payment provider or bank may reverse the debit automatically. If the money hasn’t returned after 5–7 business days, <Link href="/contact?topic=refund">contact us</Link> so we can check and arrange a refund if needed.</li>
    </ul>

    <h2>Cancellation and removal</h2>
    <p>You can’t cancel a paid gift for a refund. You can <Link href="/contact?topic=removal">ask us to take it offline and delete it</Link> at any time. Unpaid drafts are free and you can request their deletion too.</p>

    <h2>How to request a refund</h2>
    <ol>
      <li>Use our <Link href="/contact?topic=refund">contact form</Link>. Include your gift link if you received one and the payment ID from your Razorpay receipt.</li>
      <li>We’ll reply by email within 2 business days.</li>
      <li>Approved refunds go back to the original payment method within 5–7 business days of approval. Your bank may take additional time to show the credit.</li>
    </ol>
    <p>This policy doesn’t limit your rights under applicable law.</p>
    <Link className="button" href="/contact?topic=refund">Request a refund ↗</Link>
  </>;
}
