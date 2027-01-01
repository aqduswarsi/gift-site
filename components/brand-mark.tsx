import Image from "next/image";
import Link from "next/link";
import { brandName } from "@/lib/brand";

export default function BrandMark() {
  return (
    <Link href="/" className="wordmark" aria-label={`${brandName} home`}>
      <Image src="/gifutori-mark.png" width={42} height={42} alt="" unoptimized />
      <span>{brandName}</span>
    </Link>
  );
}
