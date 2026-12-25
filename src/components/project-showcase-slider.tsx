import Fade from "embla-carousel-fade";
import useEmblaCarousel from "embla-carousel-react";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from "react";
import { SITE_PROJECT_IDS } from "@/components/project-showcases";
import { useDeviceProfile } from "@/hooks/use-device-profile";

export type ShowcaseSliderHandle = {
  scrollTo: (index: number) => void;
  scrollPrev: () => void;
  scrollNext: () => void;
  getSelectedIndex: () => number;
};

export type ShowcaseCarouselState = {
  index: number;
  /** Which way the carousel just moved: 1 forward, -1 back. */
  dir: 1 | -1;
  canScrollPrev: boolean;
  canScrollNext: boolean;
};

type Slide = {
  id: string;
  name: string;
  cardTitle: string;
  Preview: ComponentType<{ isActive?: boolean }>;
};

type ProjectShowcaseSliderProps = {
  slides: readonly Slide[];
  onSelect?: (state: ShowcaseCarouselState) => void;
  className?: string;
};

const WHEEL_THRESHOLD = 18;
const WHEEL_COOLDOWN_MS = 420;
/** Length of the film wipe; keep in step with --film-ms in styles.css. */
const FILM_MS = 750;

/**
 * `useDeviceProfile()` starts every device with the SSR-safe default
 * `isMobileLanding: false`, then flips to the real value in an effect
 * shortly after mount. `useFade` derives from that, so it's a real
 * false -> true (or true -> false) transition on first mount for anyone
 * whose real device doesn't match the default — i.e. real phones.
 *
 * That used to be the identity of a React `key` on this component, which
 * fully unmounted and destroyed the Embla instance, then created a brand
 * new one milliseconds later — a visible flash/reflow the moment the
 * carousel scrolled into view. `useEmblaCarousel` already reconfigures an
 * *existing* instance in place (via its own deep-compared reInit effect)
 * whenever `options`/`plugins` change, so there's no need to force a
 * remount at all — just let `useFade` flow through as an ordinary prop.
 */
export const ProjectShowcaseSlider = forwardRef<ShowcaseSliderHandle, ProjectShowcaseSliderProps>(
  function ProjectShowcaseSlider({ slides, onSelect, className }, ref) {
    const { prefersReducedMotion, isMobileLanding } = useDeviceProfile();
    // Mobile: scroll-snap swipe. Desktop: fade crossfade (drag + trackpad still work).
    const useFade = !prefersReducedMotion && !isMobileLanding;
    const plugins = useMemo(() => (useFade ? [Fade()] : []), [useFade]);
    const wheelLockRef = useRef(false);

    const [emblaRef, emblaApi] = useEmblaCarousel(
      {
        loop: true,
        align: "start",
        containScroll: "trimSnaps",
        duration: useFade ? 0 : prefersReducedMotion ? 0 : 22,
        // Fade mode: the plugin's own drag jumps around on a looping carousel, so swipes are
        // read below and move exactly one slide. Scroll mode (phones) keeps Embla's drag.
        watchDrag: !useFade,
        dragFree: false,
        skipSnaps: false,
      },
      plugins,
    );

    const [selectedIndex, setSelectedIndex] = useState(0);
    // Slides render their preview (and download its screenshots) only once they are
    // the current slide or next to it. Rendering all fifteen up front cost ~2 MB on
    // first load for slides most visitors never reach.
    const [rendered, setRendered] = useState<ReadonlySet<number>>(
      () => new Set(nearIndices(0, slides.length)),
    );
    useEffect(() => {
      setRendered((prev) => {
        const near = nearIndices(selectedIndex, slides.length);
        if (near.every((i) => prev.has(i))) return prev;
        return new Set([...prev, ...near]);
      });
    }, [selectedIndex, slides.length]);

    // Film transition: the new slide is wiped in over the old one, which recedes underneath and
    // is hidden once the wipe has finished. Only transform, opacity and clip-path animate.
    const lastIndexRef = useRef(0);
    const useFadeRef = useRef(useFade);
    useFadeRef.current = useFade;
    const hideTimerRef = useRef(0);
    const [leakKey, setLeakKey] = useState(0);
    // The slide being wiped away stays "active" until the wipe ends: previews blank themselves otherwise.
    const [leaving, setLeaving] = useState<number | null>(null);

    const applySelectedSlideVisibility = useCallback(
      (index: number, previous: number, dir: 1 | -1) => {
        if (!emblaApi || !useFade) return;
        const { dragHandler, slideRegistry } = emblaApi.internalEngine();
        if (dragHandler.pointerDown()) return;

        const root = emblaApi.rootNode().parentElement;
        if (root) root.dataset.dir = dir === 1 ? "next" : "prev";
        window.clearTimeout(hideTimerRef.current);

        const slidesInSnap = slideRegistry[index] ?? [index];
        const moved = previous !== index;
        const nodes = emblaApi.slideNodes();
        // The fade plugin parks every unselected slide off to the side; the one leaving is
        // put back in the selected slide's place so it can be seen while it is wiped away.
        const pinned = nodes[slidesInSnap[0]]?.style.transform ?? "";
        nodes.forEach((node, slideIndex) => {
          const visible = slidesInSnap.includes(slideIndex);
          const leaving = moved && !prefersReducedMotion && slideIndex === previous;
          node.removeAttribute("data-film");
          if (visible && moved && !prefersReducedMotion) {
            void node.offsetWidth; // lets a rapid second click restart the wipe
            node.dataset.film = "in";
          } else if (leaving) {
            node.dataset.film = "out";
          }
          if (leaving) node.style.transform = pinned;
          node.style.opacity = visible || leaving ? "1" : "0";
          node.style.zIndex = visible ? "2" : leaving ? "1" : "0";
          node.style.pointerEvents = visible ? "auto" : "none";
        });

        if (!moved) return;
        setLeaving(prefersReducedMotion ? null : previous);
        hideTimerRef.current = window.setTimeout(() => {
          setLeaving(null);
          // Phones switch to scroll mode a moment after load; never touch slides then.
          if (!useFadeRef.current) return;
          nodes.forEach((node, slideIndex) => {
            node.removeAttribute("data-film");
            if (slidesInSnap.includes(slideIndex)) return;
            node.style.opacity = "0";
            node.style.zIndex = "0";
          });
        }, FILM_MS + 60);
        if (moved && !prefersReducedMotion) setLeakKey((k) => k + 1);
      },
      [emblaApi, prefersReducedMotion, useFade],
    );

    useEffect(() => () => window.clearTimeout(hideTimerRef.current), []);

    // Leaving fade mode (phones, reduced motion): drop what the film transition left on the slides.
    useEffect(() => {
      if (useFade || !emblaApi) return;
      window.clearTimeout(hideTimerRef.current);
      setLeaving(null);
      emblaApi.slideNodes().forEach((node) => {
        node.style.zIndex = "";
        node.removeAttribute("data-film");
      });
    }, [emblaApi, useFade]);

    const syncCarouselState = useCallback(() => {
      if (!emblaApi) return;
      const index = emblaApi.selectedScrollSnap();
      const previous = lastIndexRef.current;
      const count = slides.length;
      let dir: 1 | -1 = index >= previous ? 1 : -1;
      // The carousel loops, so the short way round decides the direction.
      if (Math.abs(index - previous) > count / 2) dir = dir === 1 ? -1 : 1;
      lastIndexRef.current = index;
      setSelectedIndex(index);
      applySelectedSlideVisibility(index, previous, dir);
      onSelect?.({
        index,
        dir,
        canScrollPrev: emblaApi.canScrollPrev(),
        canScrollNext: emblaApi.canScrollNext(),
      });
    }, [applySelectedSlideVisibility, emblaApi, onSelect, slides.length]);

    useEffect(() => {
      if (!emblaApi) return;
      syncCarouselState();
      emblaApi.on("select", syncCarouselState);
      emblaApi.on("reInit", syncCarouselState);
      return () => {
        emblaApi.off("select", syncCarouselState);
        emblaApi.off("reInit", syncCarouselState);
      };
    }, [emblaApi, syncCarouselState]);

    // Swipe or drag across the stage (fade mode): one slide per gesture, with the film wipe.
    useEffect(() => {
      if (!emblaApi || !useFade) return;
      const root = emblaApi.rootNode();
      let start: { x: number; y: number } | null = null;

      const onDown = (event: PointerEvent) => {
        if (event.button !== 0) return;
        start = { x: event.clientX, y: event.clientY };
      };
      const onUp = (event: PointerEvent) => {
        if (!start) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        start = null;
        if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        if (dx < 0) emblaApi.scrollNext();
        else emblaApi.scrollPrev();
      };

      root.addEventListener("pointerdown", onDown);
      window.addEventListener("pointerup", onUp);
      return () => {
        root.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointerup", onUp);
      };
    }, [emblaApi, useFade]);

    // Trackpad / mouse-wheel horizontal swipe → next/prev (Embla ignores wheel by default).
    useEffect(() => {
      if (!emblaApi) return;
      const root = emblaApi.rootNode();

      const onWheel = (event: WheelEvent) => {
        const absX = Math.abs(event.deltaX);
        const absY = Math.abs(event.deltaY);
        if (absX < WHEEL_THRESHOLD || absX <= absY) return;

        event.preventDefault();
        if (wheelLockRef.current) return;

        wheelLockRef.current = true;
        // Swipe left (fingers/content move left) → next project.
        if (event.deltaX > 0) emblaApi.scrollNext();
        else emblaApi.scrollPrev();

        window.setTimeout(() => {
          wheelLockRef.current = false;
        }, WHEEL_COOLDOWN_MS);
      };

      root.addEventListener("wheel", onWheel, { passive: false });
      return () => root.removeEventListener("wheel", onWheel);
    }, [emblaApi]);

    useImperativeHandle(
      ref,
      () => ({
        scrollTo: (index: number) => emblaApi?.scrollTo(index),
        scrollPrev: () => emblaApi?.scrollPrev(),
        scrollNext: () => emblaApi?.scrollNext(),
        getSelectedIndex: () => emblaApi?.selectedScrollSnap() ?? selectedIndex,
      }),
      [emblaApi, selectedIndex],
    );

    const emblaModeClass = useFade
      ? "projects-embla--fade"
      : prefersReducedMotion
        ? "projects-embla--reduced"
        : "projects-embla--scroll";

    return (
      <div className={className}>
        <div
          ref={emblaRef}
          className={`projects-embla ${emblaModeClass} h-full overflow-hidden rounded-[inherit]`}
        >
          <div className="projects-embla__container">
            {slides.map((slide, index) => (
              <div
                key={slide.id}
                className="projects-embla__slide"
                data-kind={SITE_PROJECT_IDS.includes(slide.id) ? "site" : "app"}
                role="group"
                aria-roledescription="slide"
                aria-label={`${slide.cardTitle} showcase`}
                aria-hidden={index !== selectedIndex}
                inert={index !== selectedIndex ? true : undefined}
              >
                <div className="projects-embla__slide-inner">
                  {rendered.has(index) ? (
                    <slide.Preview isActive={index === selectedIndex || index === leaving} />
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
        {useFade && leakKey > 0 && (
          <span key={leakKey} className="film-leak" aria-hidden>
            <i />
          </span>
        )}
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          Showing {slides[selectedIndex]?.cardTitle ?? "project"} — slide {selectedIndex + 1} of{" "}
          {slides.length}
        </span>
      </div>
    );
  },
);

/** The slide itself and its neighbours on both sides (the carousel loops). */
function nearIndices(index: number, count: number) {
  if (count === 0) return [];
  return [index, (index + 1) % count, (index - 1 + count) % count];
}

export type { Slide as ShowcaseSlide };
