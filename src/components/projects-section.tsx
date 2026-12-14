import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import {
  ProjectShowcaseSlider,
  type ShowcaseCarouselState,
  type ShowcaseSliderHandle,
} from "@/components/project-showcase-slider";
import { PROJECT_SHOWCASES, PROJECT_TRY_LINKS } from "@/components/project-showcases";
import { BUILD_FACTS, proofCounts, statusLabel } from "@/data/build-facts";
import { SITE_FACTS } from "@/data/site-facts";
import { track } from "@vercel/analytics";
import { ProjectValueCards } from "@/components/project-value-cards";
import { useDeviceProfile } from "@/hooks/use-device-profile";
import { useSectionInView } from "@/hooks/use-section-in-view";
import { openBookingForm } from "@/lib/open-booking-form";

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;
const MOTION_DURATION = 0.45;
const projects = PROJECT_SHOWCASES;

/** Says plainly what a build is: a live client site, a delivered client build, or our own work. */
function BuildStatusChip({ facts }: { facts: NonNullable<(typeof BUILD_FACTS)[string]> }) {
  return (
    <span className={`build-status-chip build-status-chip--${facts.status}`}>
      {facts.status === "live" && <i className="build-status-chip__dot" aria-hidden />}
      {statusLabel(facts)}
    </span>
  );
}

// Opacity-only on purpose: this reveal fires while the visitor is still
// scrolling, and any translate/scale here moves content against the scroll
// (reads as a bounce), while fractional scaling of the detailed project
// mockups re-samples their text every frame (reads as shimmer).
function revealProps(reduceMotion: boolean, inView: boolean, delay = 0) {
  if (reduceMotion) {
    return { initial: false as const, animate: undefined, transition: undefined };
  }

  return {
    initial: { opacity: 0 },
    animate: { opacity: inView ? 1 : 0 },
    transition: { duration: MOTION_DURATION, ease: REVEAL_EASE, delay },
  };
}

export function ProjectsSection() {
  const { sectionRef, sectionInView } = useSectionInView();
  const sliderRef = useRef<ShowcaseSliderHandle>(null);
  const [carousel, setCarousel] = useState<ShowcaseCarouselState>({
    index: 0,
    canScrollPrev: projects.length > 1,
    canScrollNext: projects.length > 1,
  });
  // Framer Motion's own useReducedMotion() reads matchMedia synchronously on
  // the client's first render, before hydration reconciles against the
  // server's (always-false) output — a guaranteed mismatch whenever a real
  // visitor has OS-level reduced motion on. useDeviceProfile()'s value stays
  // false until a post-mount effect confirms it, matching SSR safely.
  const { prefersReducedMotion: reduceMotion } = useDeviceProfile();

  const project = projects[carousel.index];
  const facts = BUILD_FACTS[project.id];
  const tryLink = PROJECT_TRY_LINKS[project.id];
  const liveUrl = facts?.liveUrl ?? tryLink?.url;
  const liveLabel = facts?.liveUrl ? "View live site" : tryLink?.label;
  const proof = proofCounts();

  const syncCarousel = useCallback((state: ShowcaseCarouselState) => {
    setCarousel(state);
  }, []);

  const goToProject = useCallback((index: number) => {
    sliderRef.current?.scrollTo(index);
  }, []);

  const scrollPrev = useCallback(() => {
    sliderRef.current?.scrollPrev();
  }, []);

  const scrollNext = useCallback(() => {
    sliderRef.current?.scrollNext();
  }, []);

  const handleCarouselKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          scrollPrev();
          break;
        case "ArrowRight":
          event.preventDefault();
          scrollNext();
          break;
        case "Home":
          event.preventDefault();
          goToProject(0);
          break;
        case "End":
          event.preventDefault();
          goToProject(projects.length - 1);
          break;
        default:
          break;
      }
    },
    [goToProject, scrollNext, scrollPrev],
  );

  return (
    <section
      ref={sectionRef}
      id="work"
      data-scroll-snap="work"
      aria-labelledby="projects-heading"
      className={`projects-section safe-area-x section-surface snap-section-flow relative isolate overflow-x-clip px-4 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14${sectionInView ? " projects-in-view" : ""}`}
    >
      <div className="projects-glow projects-glow--cyan" aria-hidden />
      <div className="projects-glow projects-glow--magenta" aria-hidden />

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <header className="projects-header">
          <div className="projects-header-main">
            <motion.h2
              id="projects-heading"
              data-weight="300 900"
              className="projects-heading font-display font-black uppercase tracking-tighter text-foreground"
              {...revealProps(reduceMotion, sectionInView, 0)}
            >
              Projects
            </motion.h2>
            <motion.p
              className="projects-hint projects-hint--desktop"
              {...revealProps(reduceMotion, sectionInView, 0.04)}
            >
              Use the arrows or tap a card to look around.
            </motion.p>
            <motion.p
              className="projects-hint projects-hint--mobile"
              {...revealProps(reduceMotion, sectionInView, 0.04)}
            >
              Swipe to look around.
            </motion.p>
            {proof.delivered > 0 && (
              <motion.p
                className="projects-proof"
                {...revealProps(reduceMotion, sectionInView, 0.06)}
              >
                <span className="projects-proof__dot" aria-hidden />
                <span className="sr-only">{proof.delivered}</span>
                <span data-count={proof.delivered} aria-hidden="true">
                  {proof.delivered}
                </span>{" "}
                client builds · <span className="sr-only">{proof.live}</span>
                <span data-count={proof.live} aria-hidden="true">
                  {proof.live}
                </span>{" "}
                live right now
                {proof.own > 0 && (
                  <>
                    {" "}
                    · <span className="sr-only">{proof.own}</span>
                    <span data-count={proof.own} aria-hidden="true">
                      {proof.own}
                    </span>{" "}
                    tools we built for ourselves
                  </>
                )}
                {SITE_FACTS.responseTime && (
                  <span className="projects-proof__resp">
                    <span className="projects-proof__sep"> · </span>We reply{" "}
                    {SITE_FACTS.responseTime}
                  </span>
                )}
              </motion.p>
            )}
          </div>
        </header>

        <motion.div className="projects-stage" {...revealProps(reduceMotion, sectionInView, 0.08)}>
          <div className="projects-showcase-shell">
            <div
              className="projects-carousel-region"
              role="region"
              aria-roledescription="carousel"
              aria-label="Selected project builds"
              tabIndex={0}
              onKeyDown={handleCarouselKeyDown}
            >
              <div className="project-showcase-card relative overflow-hidden rounded-2xl border sm:rounded-3xl">
                <button
                  type="button"
                  className="projects-showcase-arrow projects-showcase-arrow--prev touch-target"
                  aria-label="Previous project"
                  onClick={scrollPrev}
                >
                  <ChevronLeft className="size-5 sm:size-6" aria-hidden />
                </button>
                <button
                  type="button"
                  className="projects-showcase-arrow projects-showcase-arrow--next touch-target"
                  aria-label="Next project"
                  onClick={scrollNext}
                >
                  <ChevronRight className="size-5 sm:size-6" aria-hidden />
                </button>

                <ProjectShowcaseSlider
                  ref={sliderRef}
                  slides={projects}
                  onSelect={syncCarousel}
                  className="projects-showcase-mockup relative z-[0]"
                />

                <div className="projects-showcase-scrim" aria-hidden />

                <div className="projects-card-overlay--desktop flex-col justify-end">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={project.id}
                      className="pointer-events-auto"
                      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.5, ease: REVEAL_EASE }}
                    >
                      <div className="projects-card-overlay__meta mb-1 flex items-center justify-between gap-2 sm:mb-2">
                        <div className="projects-card-overlay__counter inline-flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-text-soft sm:text-sm sm:tracking-[0.2em]">
                          {String(carousel.index + 1).padStart(2, "0")} /{" "}
                          {String(projects.length).padStart(2, "0")}
                          {facts && <BuildStatusChip facts={facts} />}
                        </div>
                        <span className="projects-card-overlay__tag rounded-full border border-glass bg-glass-bg px-2 py-0.5 text-[8px] font-medium uppercase tracking-[0.14em] text-foreground backdrop-blur sm:px-3 sm:py-1 sm:text-xs sm:tracking-[0.18em]">
                          {project.tag}
                        </span>
                      </div>

                      <div className="projects-card-overlay__copy flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
                        <div className="min-w-0">
                          <h3 className="project-showcase-title min-w-0 font-display font-black tracking-tight text-foreground">
                            {project.name}
                          </h3>
                          {facts?.result && <p className="projects-result">{facts.result}</p>}
                          {facts?.dataNote && (
                            <p className="projects-data-note">{facts.dataNote}</p>
                          )}
                        </div>
                        <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:gap-3 sm:self-auto">
                          {liveUrl && (
                            <a
                              href={liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${liveLabel}: ${project.name} (opens in a new tab)`}
                              onClick={() => track("project_live_click", { project: project.id })}
                              className="projects-contact-cta hero-btn hero-btn--secondary touch-target inline-flex shrink-0"
                            >
                              <span>{liveLabel}</span>
                              <ArrowUpRight className="size-4" aria-hidden />
                            </a>
                          )}
                          <a
                            href="#book"
                            onClick={(e) => {
                              e.preventDefault();
                              track("book_call_click", { source: "projects" });
                              openBookingForm();
                            }}
                            className="projects-contact-cta hero-btn hero-btn--secondary touch-target inline-flex shrink-0"
                          >
                            <span>Book a call</span>
                            <ArrowUpRight className="size-4" aria-hidden />
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={project.id}
                className="projects-mobile-caption sm:hidden"
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.4, ease: REVEAL_EASE }}
              >
                <div className="projects-mobile-caption__meta">
                  <span className="projects-mobile-caption__index">
                    {String(carousel.index + 1).padStart(2, "0")} /{" "}
                    {String(projects.length).padStart(2, "0")}
                  </span>
                  <span className="projects-mobile-caption__tag">{project.tag}</span>
                </div>
                {facts && <BuildStatusChip facts={facts} />}
                <h3 className="projects-mobile-caption__title">{project.name}</h3>
                {facts?.result && <p className="projects-result">{facts.result}</p>}
                {facts?.dataNote && <p className="projects-data-note">{facts.dataNote}</p>}
                <a
                  href="#book"
                  onClick={(e) => {
                    e.preventDefault();
                    track("book_call_click", { source: "projects" });
                    openBookingForm();
                  }}
                  className="projects-contact-cta hero-btn hero-btn--secondary touch-target inline-flex w-full justify-center sm:w-auto"
                >
                  <span>Book a call</span>
                  <ArrowUpRight className="size-4" aria-hidden />
                </a>
                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${liveLabel}: ${project.name} (opens in a new tab)`}
                    onClick={() => track("project_live_click", { project: project.id })}
                    className="projects-contact-cta hero-btn hero-btn--secondary touch-target inline-flex w-full justify-center sm:w-auto"
                  >
                    <span>{liveLabel}</span>
                    <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                )}
              </motion.div>
            </AnimatePresence>

            <div
              className="projects-dots-rail hidden flex-col gap-3.5 lg:flex"
              role="tablist"
              aria-label="Project slides"
            >
              {projects.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  // Roving tab stop: only the current dot is in the tab order; the
                  // project cards below already give every project its own stop.
                  tabIndex={index === carousel.index ? 0 : -1}
                  aria-label={`Show ${item.cardTitle} project`}
                  aria-selected={index === carousel.index}
                  aria-controls="projects-carousel-panel"
                  onClick={() => goToProject(index)}
                  className={`projects-dot-rail touch-target flex items-center justify-center ${
                    index === carousel.index ? "projects-dot-rail--active" : ""
                  }`}
                >
                  <span className="projects-dot block rounded-full" />
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={project.id}
              className="projects-whatsapp-pitch"
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.4, ease: REVEAL_EASE }}
            >
              <p className="projects-whatsapp-pitch__headline">
                <span>{project.explainer.lead}</span>
                <span className="projects-whatsapp-pitch__accent">{project.explainer.accent}</span>
              </p>
              <p className="projects-whatsapp-pitch__body">{project.explainer.body}</p>
            </motion.div>
          </AnimatePresence>

          <div className="projects-carousel-controls safe-area-bottom mt-2 flex items-center justify-center sm:mt-3">
            <div
              id="projects-carousel-panel"
              className="projects-dots flex items-center justify-center gap-2"
              role="tablist"
              aria-label="Project slides"
            >
              {projects.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  // Roving tab stop: only the current dot is in the tab order; the
                  // project cards below already give every project its own stop.
                  tabIndex={index === carousel.index ? 0 : -1}
                  aria-label={`Show ${item.cardTitle} project`}
                  aria-selected={index === carousel.index}
                  onClick={() => goToProject(index)}
                  className={`projects-dot-button touch-target${index === carousel.index ? " projects-dot-button--active" : ""}`}
                >
                  <span
                    className={`projects-dot block rounded-full${
                      index === carousel.index ? " projects-dot--active" : ""
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <ProjectValueCards activeIndex={carousel.index} onSelect={goToProject} />
        </motion.div>
      </div>
    </section>
  );
}
