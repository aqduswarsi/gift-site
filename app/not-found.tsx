import Link from "next/link";
import { brandName } from "@/lib/brand";

export default function NotFound() {
  return <main className="shell missing">
    <h1>This gift isn’t available</h1>
    <p>The link may have expired. Check with the person who sent it.</p>
    <Link className="button" href="/">Go to {brandName} ↗</Link>
  </main>;
}
