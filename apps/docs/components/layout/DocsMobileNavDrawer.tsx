"use client";

import { Button } from "@punctul/core/button";
import { Modal, ModalClose, ModalContent, ModalHeader, ModalTitle } from "@punctul/core/modal";
import { ScrollArea } from "@punctul/core/scroll-area";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useMobileNav } from "./MobileNavProvider";
import { SidebarActiveScroller } from "./SidebarActiveScroller";

export interface DocsMobileNavDrawerProps {
  children: ReactNode;
  /** Drawer id referenced by the navbar trigger. */
  id?: string | undefined;
  /** Heading shown above the navigation tree. */
  title?: string | undefined;
  /** Used to build the close button's accessible name. */
  ariaLabel?: string | undefined;
}

/**
 * Mobile navigation drawer built on the ShinUI <Modal variant="drawer">
 * primitive (native top-layer `<dialog>` panel with slide animation, focus
 * trapping, Escape and backdrop dismissal).
 *
 * The dialog element stays mounted so the native element can synchronize
 * `showModal()`/`close()`, but the navigation tree is only rendered while open
 * — that keeps one copy of the (large) docs nav out of the DOM at rest.
 */
export function DocsMobileNavDrawer({
  children,
  id = "docs-mobile-nav",
  title = "Documentation",
  ariaLabel = "Documentation navigation",
}: DocsMobileNavDrawerProps) {
  const { open, setOpen } = useMobileNav();

  return (
    <Modal
      id={id}
      variant="drawer"
      side="left"
      size="sm"
      dragToDismiss
      open={open}
      onOpenChange={setOpen}
    >
      <ModalContent className="shin-docs-mobile-nav">
        {open && (
          <>
            <ModalHeader className="flex-row justify-between items-center gap-sm">
              <ModalTitle>{title}</ModalTitle>
              <ModalClose
                render={
                  <Button
                    variant="ghost"
                    iconOnly
                    density="compact"
                    data-autofocus
                    aria-label={`Close ${ariaLabel.toLowerCase()}`}
                  />
                }
              >
                <X size={18} />
              </ModalClose>
            </ModalHeader>
            <ScrollArea className="min-h-0 flex-1">
              <SidebarActiveScroller />
              {children}
            </ScrollArea>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
