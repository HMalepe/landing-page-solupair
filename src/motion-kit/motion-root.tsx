import { useEffect } from "react";
import type { MotionInstance } from "./engine/motion/index.js";

/**
 * Boots the Solupair motion kit (GSAP + ScrollTrigger + Lenis) on the client,
 * after the page has hydrated and painted. Render it as the LAST child of a
 * page: effects run in order, so by the time this one runs the page above it
 * has hydrated and GSAP can safely write inline styles. The engine reads
 * `document` at import time, so it is loaded lazily and never runs during SSR.
 *
 * Choices against the kit's defaults (see src/motion-kit/DECISION_LOG.md):
 * no loader (the hero already has its own entrance), no custom cursor and no
 * progress rail (the projects carousel already has a dot rail on the right).
 */
export function MotionRoot() {
  useEffect(() => {
    let instance: MotionInstance | null = null;
    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;

    void Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
      import("gsap/Flip"),
      import("lenis"),
      import("./engine/motion/index.js"),
    ]).then(([gsapMod, stMod, flipMod, lenisMod, engine]) => {
      if (cancelled) return;
      // Two frames so layout and fonts have settled before anything is measured.
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          if (cancelled) return;
          instance = engine.initMotion({
            libs: {
              gsap: gsapMod.gsap,
              ScrollTrigger: stMod.ScrollTrigger,
              Flip: flipMod.Flip,
              Lenis: lenisMod.default,
            },
            loader: false,
            cursor: false,
            rail: false,
          });
        });
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      instance?.destroy();
    };
  }, []);

  return (
    <>
      <div className="sp-grain" aria-hidden />
      <div className="sp-scrollbar" aria-hidden />
    </>
  );
}
