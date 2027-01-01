"use client";

import { useActionState, useState } from "react";
import { submitRequest } from "./submit";
import { topics, type Topic } from "./topics";

export default function ContactForm({ initialTopic }: { initialTopic: Topic }) {
  const [result, submit, pending] = useActionState(submitRequest, { sent: false, error: "" });
  const [values, setValues] = useState({ topic: String(initialTopic), name: "", email: "", giftLink: "", details: "" });
  function field(key: keyof typeof values) {
    return {
      id: key, name: key, value: values[key],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const value = event.target.value;
        setValues(current => ({ ...current, [key]: value }));
      },
    };
  }

  if (result.sent) return <p role="status" className="terms-summary">Your message reached gifutori. We’ll reply by email within 2 business days.</p>;
  return <form className="gift-form support-form" action={submit} aria-labelledby="support-heading">
    <h2 id="support-heading">Send us a message</h2>
    <p>We reply by email within 2 business days. If your question is about a gift, please include its link.</p>
    <fieldset disabled={pending}>
      <label htmlFor="topic">What’s it about?</label>
      <select {...field("topic")} required>
        {Object.entries(topics).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
      <label htmlFor="name">Your name</label>
      <input {...field("name")} required type="text" autoComplete="name" maxLength={100} />
      <label htmlFor="email">Your email</label>
      <input {...field("email")} required type="email" autoComplete="email" maxLength={254} />
      <label htmlFor="giftLink">Gift link <small>(if it’s about a gift)</small></label>
      <input {...field("giftLink")} type="url" placeholder="https://" maxLength={2048} />
      <label htmlFor="details">Message</label>
      <textarea {...field("details")} required minLength={5} maxLength={1200} rows={5}
        placeholder={values.topic === "refund" ? "Include the payment ID from your Razorpay receipt and tell us what happened." : "Tell us how we can help."} />
      <small>Never share a PIN, OTP or card number.</small>
      <button className="button" type="submit">{pending ? "Sending…" : "Send message ↗"}</button>
    </fieldset>
    {result.error && <p role="alert" className="form-error">{result.error}</p>}
  </form>;
}
