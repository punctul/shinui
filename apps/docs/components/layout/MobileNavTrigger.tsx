"use client";

import { Button } from "@punctul/core/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@punctul/core/tooltip";
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { isDocsRoute } from "@/lib/site";
import { useMobileNav } from "./MobileNavProvider";

export function MobileNavTrigger() {
  const { open, setOpen } = useMobileNav();
  const pathname = usePathname();
  const isDocs = isDocsRoute(pathname);
  const label = isDocs ? "Open documentation navigation" : "Open site navigation";

  return (
    <Tooltip placement="bottom">
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            iconOnly
            density="compact"
            className="md:hidden"
            onClick={() => setOpen(true)}
            aria-label={label}
            aria-expanded={open}
            aria-controls={isDocs ? "docs-mobile-nav" : "site-mobile-nav"}
          />
        }
      >
        <Menu size={18} />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
