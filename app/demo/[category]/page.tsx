import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import BrandMark from "@/components/brand-mark";
import GiftScene from "@/components/gift-scene";
import { createPath, resolveCategory, demoPath, templates } from "@/lib/catalog";

export default async function Demo({ params }: { params: Promise<{ category: string }> }) {
  const { category: requested } = await params;
  const category = resolveCategory(requested);
  if (!category) notFound();
  if (requested !== category) permanentRedirect(demoPath(category));
  const template = templates[category];


  return <main className="demo-page">
    <nav className="demo-nav shell" aria-label="Template demo">
      <BrandMark />
      <Link className="demo-back" href="/#templates">← All templates</Link>
      <Link className="button button-small" href={createPath(category)}>Make this gift <span aria-hidden="true">↗</span></Link>
    </nav>
    <GiftScene category={category} name={template.sampleName} message={template.sampleMessage} photos={[template.samplePhoto]} />
  </main>;
}
