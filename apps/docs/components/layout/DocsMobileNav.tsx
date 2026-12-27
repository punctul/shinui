"use client";

import { Nav } from "@punctul/core/nav";
import { DocsNavTree } from "./DocsNavTree";

export function DocsMobileNav() {
  return (
    <Nav aria-label="Documentation navigation" variant="pill" size="md" className="h-full">
      <DocsNavTree />
    </Nav>
  );
}
