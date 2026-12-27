import { NavSkipLink } from "@punctul/core/nav";
import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { HydrationMarker } from "@/components/layout/HydrationMarker";
import { MobileNavProvider } from "@/components/layout/MobileNavProvider";
import { Navbar } from "@/components/layout/Navbar";
import { NavPathBridge } from "@/components/layout/NavPathBridge";
import { SiteMobileNavDialog } from "@/components/layout/SiteMobileNavDialog";
import { SITE_URL } from "@/lib/site";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

const displayFont = Space_Grotesk({
  subsets: ["latin"],
  // shinui-dogfood: allow --font-display is a next/font CSS variable, not a typography utility
  variable: "--font-display",
  display: "swap",
});

const SITE_TITLE = "ShinUI — Server-first React 19 UI for data-dense applications";
const SITE_DESCRIPTION =
  "ShinUI is a React 19 UI system for data-dense products: RSC-safe components, virtualization for 100,000+ rows, in-house SVG/Canvas charts, headless hooks, and package or source distribution.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
};

/* Browser chrome colors approximate --shin-bg light/dark (OKLCH is not valid here). */
export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7fa" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0e13" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={displayFont.variable}>
      <head>
        <link rel="mask-icon" href="/icons/logo-transparent-flat.svg" color="#0A0D12" />
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: inline blocking theme script to prevent FOUC */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <div className="min-h-screen flex flex-col">
          <NavSkipLink href="#main-content" />
          <MobileNavProvider>
            <NavPathBridge>
              <Navbar />
              {children}
              <SiteMobileNavDialog />
              <HydrationMarker />
            </NavPathBridge>
          </MobileNavProvider>
        </div>
      </body>
    </html>
  );
}
