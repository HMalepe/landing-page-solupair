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
import { useDeviceProfile } from "@/hooks/use-device-profile";

export type ShowcaseSliderHandle = {
  scrollTo: (index: number) => void;
  scrollPrev: () => void;
  scrollNext: () => void;
  getSelectedIndex: () => number;
};

export type ShowcaseCarouselState = {
  index: number;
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
        watchDrag: true,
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

    const applySelectedSlideVisibility = useCallback(
      (index: number) => {
        if (!emblaApi || !useFade) return;
        const { dragHandler, slideRegistry } = emblaApi.internalEngine();
        if (dragHandler.pointerDown()) return;

        const slidesInSnap = slideRegistry[index] ?? [index];
        emblaApi.slideNodes().forEach((node, slideIndex) => {
          const visible = slidesInSnap.includes(slideIndex);
          node.style.opacity = visible ? "1" : "0";
          node.style.pointerEvents = visible ? "auto" : "none";
        });
      },
      [emblaApi, useFade],
    );

    const syncCarouselState = useCallback(() => {
      if (!emblaApi) return;
      const index = emblaApi.selectedScrollSnap();
      setSelectedIndex(index);
      applySelectedSlideVisibility(index);
      onSelect?.({
        index,
        canScrollPrev: emblaApi.canScrollPrev(),
        canScrollNext: emblaApi.canScrollNext(),
      });
    }, [applySelectedSlideVisibility, emblaApi, onSelect]);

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
                role="group"
                aria-roledescription="slide"
                aria-label={`${slide.cardTitle} showcase`}
                aria-hidden={index !== selectedIndex}
                inert={index !== selectedIndex ? true : undefined}
              >
                <div className="projects-embla__slide-inner">
                  {rendered.has(index) ? (
                    <slide.Preview isActive={index === selectedIndex} />
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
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
