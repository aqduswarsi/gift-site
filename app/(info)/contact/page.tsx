import Link from "next/link";
import ContactForm from "./contact-form";
import { isTopic } from "./topics";

export const metadata = { title: "Contact us" };

export default async function Contact({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;
  const initialTopic = isTopic(topic) ? topic : "question";
  return <>
    <p className="eyebrow">GIFUTORI SUPPORT</p>
    <h1>Contact us</h1>
    <p>Have a question, a problem with a gift or a photo you’d like taken down? Send us a message.</p>
    <ContactForm key={initialTopic} initialTopic={initialTopic} />
    <p>For payment help, see our <Link href="/refunds">refund and cancellation policy</Link>. You can also <a href="https://razorpay.com/support/#request" target="_blank" rel="noreferrer">contact Razorpay</a> with your transaction reference.</p>
  </>;
}
