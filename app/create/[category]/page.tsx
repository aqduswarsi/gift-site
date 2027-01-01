import SiteFooter from "@/components/site-footer";
import Link from "next/link";
import BrandMark from "@/components/brand-mark";
import { notFound, permanentRedirect } from "next/navigation";
import Composer from "@/components/composer";
import { resolveCategory, createPath } from "@/lib/catalog";

export default async function CreateGift({ params }: { params: Promise<{ category: string }> }) {
  const { category: requested } = await params;
  const category = resolveCategory(requested);
  if (!category) notFound();
  if (requested !== category) permanentRedirect(createPath(category));
  return <><main className="portrait-workspace">
    <nav className="studio-nav" aria-label="Main">
      <BrandMark />
      <Link className="text-link" href="/#templates">← All templates</Link>
    </nav>
    <Composer key={category} category={category} />
  </main><SiteFooter studio /></>;

}
