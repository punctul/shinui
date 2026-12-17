"use client";

import { Button } from "@punctul/core/button";
import { Navbar, NavbarInner, type NavbarVariant } from "@punctul/core/navbar";
import { definePlayground } from "@/components/playground/define-playground";

interface NavbarPlaygroundProps {
  variant: NavbarVariant;
  hideOnScroll: boolean;
}

export const Playground = definePlayground<NavbarPlaygroundProps>({
  component: "Navbar",
  module: "@punctul/core/navbar",
  controls: {
    variant: {
      options: ["solid", "blur", "transparent", "ghost"],
      default: "solid",
    },
    hideOnScroll: {
      default: true,
    },
  },
  render: (values) => (
    <Navbar variant={values.variant} hideOnScroll={values.hideOnScroll} className="relative">
      <NavbarInner>
        <span className="font-extrabold text-shin-md">ShinUI</span>
        <div className="flex items-center gap-xs">
          <Button variant="ghost" density="compact">
            Docs
          </Button>
          <Button variant="soft" density="compact">
            GitHub
          </Button>
        </div>
      </NavbarInner>
    </Navbar>
  ),
});
