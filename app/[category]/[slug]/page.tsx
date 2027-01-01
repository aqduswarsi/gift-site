import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import GiftScene from "@/components/gift-scene";
import { brandName } from "@/lib/brand";
import { resolveCategory } from "@/lib/catalog";
import { findPublicGift } from "@/lib/gifts";

export const dynamic = "force-dynamic";
export const metadata = { title: `A gift for you · ${brandName}`, robots: { index: false, follow: false } };

export default async function GiftPage({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category: requested, slug } = await params;
  const category = resolveCategory(requested);
  if (!category) notFound();
  if (requested !== category) permanentRedirect(`/${category}/${encodeURIComponent(slug)}`);
  const gift = await findPublicGift(category, slug);
  if (!gift) notFound();

  return (
    <main className="gift-page">
      <GiftScene category={category} name={gift.name} message={gift.message} photos={gift.photos.flatMap((photo) => photo.url ? [photo.url] : [])} />
      <Link className="recipient-footer" href="/#templates">Make a gift of your own ↗</Link>
    </main>
  );
}
