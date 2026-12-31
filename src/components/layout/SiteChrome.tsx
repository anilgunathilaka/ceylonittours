"use client";

import type { ReactNode } from "react";
import { usePathname, useSelectedLayoutSegment } from "next/navigation";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";

/**
 * The public header, footer and WhatsApp button, left out on admin pages (the admin has its own layout)
 * and the coming soon page.
 * Header and footer are rendered on the server and passed in, so they stay server components.
 */
export function SiteChrome({ header, footer, children }: { header: ReactNode; footer: ReactNode; children: ReactNode }) {
  const pathname = usePathname();
  // The page being shown, not the address: the coming soon page also appears at "/"
  const segment = useSelectedLayoutSegment();
  const bare = pathname === "/admin" || pathname.startsWith("/admin/") || segment === "coming-soon";

  // Tour pages have a price bar fixed to the bottom on small screens
  const hasBottomBar = /^\/tour-packages\/(?!availability$)[^/]+$/.test(pathname);

  return (
    <>
      {!bare && header}
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {!bare && footer}
      {!bare && <WhatsAppButton raised={hasBottomBar} />}
    </>
  );
}
