import { NavSkipLink } from "@punctul/core/nav";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MobileNavProvider } from "@/components/layout/MobileNavProvider";
import { Navbar } from "@/components/layout/Navbar";
import { NavPathBridge } from "@/components/layout/NavPathBridge";
import { SiteMobileNavDialog } from "@/components/layout/SiteMobileNavDialog";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShinUI — Server-first React 19 UI for data-dense applications",
  description:
    "ShinUI is a React 19 UI system for data-dense products: RSC-safe components, 100k-row virtualization, zero-dependency charts, headless hooks, and package or source distribution.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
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
            </NavPathBridge>
          </MobileNavProvider>
        </div>
      </body>
    </html>
  );
}
