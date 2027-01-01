import Link from "next/link";
import { categories, createPath, demoPath, templates } from "@/lib/catalog";

export const metadata = { title: "Pricing" };

export default function Pricing() {
  return <>
    <p className="eyebrow">PRICING</p>
    <h1>Preview for free.<br />Pay once to share.</h1>
    <p>Choose a gift, add your photo and write your message. Try the animation as often as you like before unlocking your link.</p>
    <div className="price-list">
      {categories.map(key => {
        const template = templates[key];
        return <article key={key}>
          <div className="template-heading">
            <h2>{template.name}</h2>
            <span className="template-price">₹{template.price}</span>
          </div>
          <p>{template.description}</p>
          <div className="template-actions">
            <Link className="button button-small" href={createPath(key)} aria-label={`Personalize ${template.name}`}>Personalize ↗</Link>
            <Link className="text-link" href={demoPath(key)} aria-label={`Preview ${template.name}`}>View demo</Link>
          </div>
        </article>;
      })}
    </div>
    <p>Each purchase unlocks one shareable link. There’s no subscription. Review the <Link href="/terms">Terms and Conditions</Link> before checkout.</p>
  </>;
}
