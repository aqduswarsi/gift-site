import Image from "next/image";
import Link from "next/link";
import { categories, createPath, demoPath, startingPrice, templates } from "@/lib/catalog";
import SiteFooter from "@/components/site-footer";
import BrandMark from "@/components/brand-mark";
export default function Home() {
  return (
    <>
      <header className="site-header">
        <nav className="shell top-nav" aria-label="Main">
          <BrandMark />
          <div className="nav-links">
            <a href="#how">How it works</a>
            <a href="#questions">FAQs</a>
          </div>
          <a className="button button-small" href="#templates">Browse gifts <span aria-hidden="true">↓</span></a>
        </nav>
      </header>
      <main className="shell">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">PERSONALIZED DIGITAL GIFTS</p>
            <h1>Make someone<br />feel <em>special.</em></h1>
            <p className="intro">Turn your photo and words into an interactive surprise. Make it yours, preview it for free, and send one link.</p>
            <a className="button" href="#templates">Explore templates <span aria-hidden="true">↗</span></a>
            <p className="price-note">From ₹{startingPrice}</p>
          </div>
          <div className="hero-art">
            <Image src={templates["her-garden"].cover} width={1672} height={941} alt="A sunlit garden path under an arch of pink roses" priority />
          </div>
        </section>
        <section id="templates" className="catalog">
          <h2>Pick a surprise</h2>
          <div className="template-grid">
            {categories.map((category) => {
              const template = templates[category];
              return <article className="template-card" key={category}>
                <Link href={demoPath(category)} className={`template-cover ${category}`} aria-label={`Preview ${template.name}`}>
                  <Image src={template.cover} width={900} height={600} alt="" />
                </Link>
                <div className="template-details">
                  <div className="template-heading"><h3>{template.name}</h3><span className="template-price">₹{template.price}</span></div>
                  <p>{template.description}</p>
                  <div className="template-actions">
                    <Link className="button button-small" href={createPath(category)} aria-label={`Personalize ${template.name}`}>Personalize <span aria-hidden="true">↗</span></Link>
                    <Link className="text-link" href={demoPath(category)} aria-label={`View demo of ${template.name}`}>View demo</Link>
                  </div>
                </div>
              </article>;
            })}
          </div>
        </section>
        <section id="how" className="how">
          <h2>How it works</h2>
          <div className="steps">
            <div><h3>Make it yours</h3><p>Pick a template and add their name, a message, and one photo.</p></div>
            <div><h3>Try the free preview</h3><p>See the animation, check your message and adjust your photo before paying.</p></div>
            <div><h3>Unlock and share</h3><p>Pay once and send the link. It opens in their browser.</p></div>
          </div>
        </section>
        <section className="faq" id="questions">
          <div><p className="eyebrow">BEFORE YOU SEND</p><h2>Common questions</h2>
            <Link href="/contact" className="text-link">Contact us ↗</Link>
          </div>
          <div>
            <details><summary>Can I preview my gift for free?</summary><p>Yes. Try your photo and message in the editor. You only pay when you want to unlock the sharing link.</p></details>
            <details><summary>How many photos do I need?</summary><p>Each gift needs one photo. We accept JPG, PNG and WebP. For portraits, choose a well-lit face and adjust the framing.</p></details>
            <details><summary>Does the recipient need an app?</summary><p>They can open the link in their browser. A recent browser with WebGL support works best for the 3D garden.</p></details>
            <details><summary>Who can see my gift?</summary><p>Anyone with the link can open or forward it. Share it carefully. <Link href="/privacy">Read our privacy policy</Link>.</p></details>
            <details><summary>Can I edit a gift after payment?</summary><p>Published gifts are final. Check the preview before paying. For help with an order, see <Link href="/refunds">refunds and cancellations</Link>.</p></details>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
