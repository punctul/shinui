"use client";

import { usePathname } from "next/navigation";
import { createContext, type ReactNode, use, useEffect, useRef, useState } from "react";

interface MobileNavContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const MobileNavContext = createContext<MobileNavContextValue | null>(null);

/**
 * Owns the mobile navigation state. The provider sits in the root layout so a
 * trigger in the navbar can open either the global site dialog or the docs
 * sidebar dialog, depending on the active route.
 */
export function MobileNavProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const previousPathname = useRef(pathname);

  useEffect(() => {
    if (previousPathname.current !== pathname) {
      setOpen(false);
      previousPathname.current = pathname;
    }
  }, [pathname]);

  return <MobileNavContext value={{ open, setOpen }}>{children}</MobileNavContext>;
}

export function useMobileNav(): MobileNavContextValue {
  const context = use(MobileNavContext);
  if (context === null) {
    throw new Error("useMobileNav must be used inside <MobileNavProvider>.");
  }
  return context;
}
