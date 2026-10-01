import { Badge } from "@punctul/core/badge";
import Link from "next/link";
import { SHINUI_VERSION } from "@/lib/site";
import { BrandMark } from "./BrandMark";

export function NavbarBrand() {
  return (
    <Link href="/" className="inline-flex items-center gap-sm transition-opacity hover:opacity-90">
      <BrandMark />
      <Badge variant="ghost" density="compact">
        {SHINUI_VERSION}
      </Badge>
    </Link>
  );
}
