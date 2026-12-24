import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { MotionRoot } from "@/motion-kit/motion-root";

/** Every page except the homepage: black header that stays put, white page, black footer. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="house-band house-band--sticky">
        <SiteHeader />
      </div>
      <main id="main" tabIndex={-1} className="house house-page">
        {children}
      </main>
      <SiteFooter />
      {/* Last, so it boots only after the page above has hydrated. */}
      <MotionRoot />
    </>
  );
}
