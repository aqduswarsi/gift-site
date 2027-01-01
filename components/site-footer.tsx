import Link from "next/link";
import { brandName } from "@/lib/brand";
import BrandMark from "./brand-mark";

export default function SiteFooter({ studio = false }: { studio?: boolean }) {
  const target = studio ? "_blank" : undefined;
  return <footer className={`gift-footer${studio ? " studio-footer" : ""}`}>
    <div className="shell">
      <div className="footer-columns">
        <div><BrandMark /><p>For the photos you keep coming back to, and the words that go with them.</p></div>
        <nav aria-label="Gifts"><strong>Make a gift</strong>
          <Link href="/#templates" target={target}>Templates</Link>
          <Link href="/#how" target={target}>How it works</Link>
          <Link href="/pricing" target={target}>Pricing</Link>
        </nav>
        <nav aria-label="Help"><strong>Get to know us</strong>
          <Link href="/about" target={target}>About us</Link>
          <Link href="/#questions" target={target}>FAQs</Link>
          <Link href="/contact" target={target}>Contact us</Link>
        </nav>
        <nav aria-label="Policies"><strong>Policies</strong>
          <Link href="/terms" target={target}>Terms and Conditions</Link>
          <Link href="/privacy" target={target}>Privacy</Link>
          <Link href="/refunds" target={target}>Refunds &amp; cancellations</Link>
        </nav>
      </div>
      <div className="footer-base"><span>© {new Date().getFullYear()} {brandName}</span><a href="#top">Back to top ↑</a></div>
    </div>
  </footer>;
}
