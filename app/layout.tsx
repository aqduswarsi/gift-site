import "./globals.css";
import { brandName } from "@/lib/brand";

export const metadata = {
  title: `${brandName} · Personalized digital gifts`,
  description: "Make a personalized digital gift with your photo and words. Preview it for free and send it with one link.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body id="top">{children}</body></html>;
}
