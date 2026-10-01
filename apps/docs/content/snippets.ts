/**
 * Shared install snippets. Guides and landing sections import these constants
 * instead of keeping private copies, so a package rename or CSS entrypoint
 * change cannot leave one page teaching a stale command.
 */

export const INSTALL_PACKAGES = "bun add @punctul/core @punctul/tokens";

export const STYLES_IMPORT = `@import "@punctul/tokens/css";
@import "@punctul/core/styles.css";`;

export const PER_COMPONENT_STYLES_IMPORT = `@import "@punctul/tokens/css";
@import "@punctul/core/base.css";
@import "@punctul/core/button/style.css";
@import "@punctul/core/modal/style.css";`;

export const TAILWIND_IMPORT = `@import "tailwindcss";
@import "@punctul/tokens/tailwind.css";
@import "@punctul/core/styles.css";`;

export const CLIENT_ISLAND_SAVE = `"use client";

import { ButtonInteractive } from "@punctul/core/button/interactive";

export function SaveAction() {
  return <ButtonInteractive loading={false}>Save changes</ButtonInteractive>;
}`;

export const CLI_QUICKSTART = `bunx shinui init
bunx shinui add button modal virtual-list
bunx shinui list
bunx shinui diff`;
