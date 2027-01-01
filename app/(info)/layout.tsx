import Link from "next/link";
import BrandMark from "@/components/brand-mark";
import SiteFooter from "@/components/site-footer";
import { brandName } from "@/lib/brand";

export const metadata = { title: { template: `%s · ${brandName}`, default: brandName } };

export default function InfoLayout({ children }: { children: React.ReactNode }) {
  return <>
    <header className="site-header"><nav className="shell top-nav" aria-label="Main">
      <BrandMark /><Link className="button button-small" href="/#templates">Make a gift ↗</Link>
    </nav></header>
    <main className="info-page">{children}</main>
    <SiteFooter />
  </>;
}
