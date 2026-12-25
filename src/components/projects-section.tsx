import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  ProjectShowcaseSlider,
  type ShowcaseCarouselState,
  type ShowcaseSliderHandle,
} from "@/components/project-showcase-slider";
import { PROJECT_SHOWCASES, PROJECT_TRY_LINKS } from "@/components/project-showcases";
import { BUILD_FACTS, statusLabel, type BuildStatus } from "@/data/build-facts";
import { track } from "@vercel/analytics";
import { useDeviceProfile } from "@/hooks/use-device-profile";
import { openBookingForm } from "@/lib/open-booking-form";

const projects = PROJECT_SHOWCASES;

// The demo dialog is only fetched when someone asks for it.
const ProjectDemo = lazy(() =>
  import("@/components/project-demo").then((m) => ({ default: m.ProjectDemo })),
);

const SHORT_STATUS: Record<BuildStatus, string> = {
  live: "live",
  shipped: "delivered",
  own: "our product",
  internal: "our own tool",
  concept: "concept",
};

/** Says plainly what a build is: a live client site, a delivered client build, or our own work. */
function BuildStatusChip({ facts }: { facts: NonNullable<(typeof BUILD_FACTS)[string]> }) {
  return (
    <span className={`build-status-chip build-status-chip--${facts.status}`}>
      {facts.status === "live" && <i className="build-status-chip__dot" aria-hidden />}
      {statusLabel(facts)}
    </span>
  );
}

const toneOf = (id: string) => `var(--tone-${BUILD_FACTS[id].tone})`;

export function ProjectsSection() {
  const stageRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<ShowcaseSliderHandle>(null);
  const [carousel, setCarousel] = useState<ShowcaseCarouselState>({
    index: 0,
    dir: 1,
    canScrollPrev: projects.length > 1,
    canScrollNext: projects.length > 1,
  });
  // Framer Motion's own useReducedMotion() reads matchMedia synchronously on
  // the client's first render, before hydration reconciles against the
  // server's (always-false) output — a guaranteed mismatch whenever a real
  // visitor has OS-level reduced motion on. useDeviceProfile()'s value stays
  // false until a post-mount effect confirms it, matching SSR safely.
  const { prefersReducedMotion: reduceMotion } = useDeviceProfile();

  const [demoOpen, setDemoOpen] = useState(false);

  // Auto-advance "playhead". Any hands-on use (arrows, chips, drag, keys) turns it off for good;
  // the visitor can switch it back on. It only runs while the stage is on screen and untouched.
  const [autoplay, setAutoplay] = useState(true);
  const [onScreen, setOnScreen] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const playing = autoplay && onScreen && !engaged && !demoOpen && !reduceMotion;
  const project = projects[carousel.index];
  const facts = BUILD_FACTS[project.id];
  const [tone, setTone] = useState({ from: toneOf(project.id), to: toneOf(project.id) });
  if (tone.to !== toneOf(project.id)) setTone({ from: tone.to, to: toneOf(project.id) });
  const tryLink = PROJECT_TRY_LINKS[project.id];
  const liveUrl = facts?.liveUrl ?? tryLink?.url;
  const liveLabel = facts?.liveUrl ? "View live site" : tryLink?.label;

  // /?p=expiry-desk opens that project. The address bar is not rewritten as you browse:
  // the router treats any history change as a navigation and resets the scroll.
  // Embla resets to slide 0 whenever the device profile settles and it reconfigures, so the
  // jump is retried on each report until it sticks or the visitor takes over.
  const dirRef = useRef<1 | -1>(1);
  const pending = useRef<number | null | undefined>(undefined);
  const syncCarousel = useCallback((state: ShowcaseCarouselState) => {
    setCarousel(state);
    if (state.dir) dirRef.current = state.dir;
    if (pending.current === undefined) {
      const wanted = new URLSearchParams(window.location.search).get("p");
      const index = projects.findIndex((item) => item.id === wanted);
      pending.current = index > 0 ? index : null;
      // Someone sent here for one project should read it, not be moved on after seven seconds.
      if (index > 0) setAutoplay(false);
    }
    const target = pending.current;
    if (target === null) return;
    if (state.index === target) pending.current = null;
    else window.setTimeout(() => sliderRef.current?.scrollTo(target), 0);
  }, []);

  const goToProject = useCallback(
    (index: number) => {
      pending.current = null;
      setAutoplay(false);
      sliderRef.current?.scrollTo(index);
      // On a phone the list sits below the stage, so bring the picture back into view.
      stageRef.current?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "nearest",
      });
    },
    [reduceMotion],
  );

  const scrollPrev = useCallback(() => {
    pending.current = null;
    setAutoplay(false);
    sliderRef.current?.scrollPrev();
  }, []);

  const scrollNext = useCallback(() => {
    pending.current = null;
    setAutoplay(false);
    sliderRef.current?.scrollNext();
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      threshold: 0.4,
    });
    io.observe(el);
    return () => io.disconnect();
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
      id="work"
      data-scroll-snap="work"
      aria-labelledby="projects-heading"
      className="house house-section projects-section"
    >
      <div className="house-wrap">
        <h2 id="projects-heading" className="house-display house-h2">
          Projects
        </h2>
      </div>

      <div
        ref={stageRef}
        className="project-showcase-card"
        role="region"
        aria-roledescription="carousel"
        aria-label="Selected project builds"
        tabIndex={0}
        onKeyDown={handleCarouselKeyDown}
        onPointerDown={() => setAutoplay(false)}
        onPointerEnter={(e) => e.pointerType === "mouse" && setEngaged(true)}
        onPointerLeave={() => setEngaged(false)}
        onFocus={() => setEngaged(true)}
        onBlur={() => setEngaged(false)}
      >
        {/* Two layers: the last colour stays put while the new one is drawn across it. */}
        <span className="projects-tone" style={{ background: tone.from }} aria-hidden />
        <span
          key={project.id}
          className="projects-tone projects-tone--in"
          style={{
            background: tone.to,
            // The colour is drawn in from the side the next slide arrives from.
            transformOrigin: dirRef.current === 1 ? "100% 50%" : "0 50%",
          }}
          aria-hidden
        />
        <button
          type="button"
          className="projects-showcase-arrow projects-showcase-arrow--prev"
          aria-label="Previous project"
          onClick={scrollPrev}
        >
          <ChevronLeft className="size-6" aria-hidden />
        </button>
        <ProjectShowcaseSlider
          ref={sliderRef}
          slides={projects}
          onSelect={syncCarousel}
          className="projects-showcase-mockup"
        />
        {autoplay && !reduceMotion && (
          <span
            key={carousel.index}
            className="film-playhead"
            style={{ animationPlayState: playing ? "running" : "paused" }}
            onAnimationEnd={() => sliderRef.current?.scrollNext()}
            aria-hidden
          />
        )}
        <button
          type="button"
          className="projects-showcase-arrow projects-showcase-arrow--next"
          aria-label="Next project"
          onClick={scrollNext}
        >
          <ChevronRight className="size-6" aria-hidden />
        </button>
      </div>

      <div className="house-wrap">
        <div key={project.id} className="projects-caption">
          <div>
            <h3 className="house-display project-showcase-title">{project.name}</h3>
            <p className="projects-caption__tag">{project.tag}</p>
            {facts && <BuildStatusChip facts={facts} />}
            {facts?.dataNote && <p className="projects-data-note">{facts.dataNote}</p>}
          </div>
          <div>
            <p className="projects-pitch">
              {project.explainer.lead} <span>{project.explainer.accent}</span>
            </p>
            <p>{project.explainer.body}</p>
            {facts?.result && <p className="projects-result">{facts.result}</p>}
            <div className="house-actions">
              <button
                type="button"
                onClick={() => setDemoOpen(true)}
                className="hero-btn hero-btn--primary touch-target"
              >
                <span>See it in action</span>
                <Play className="size-4" aria-hidden />
              </button>
              {liveUrl && (
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${liveLabel}: ${project.name} (opens in a new tab)`}
                  onClick={() => track("project_live_click", { project: project.id })}
                  className="hero-btn hero-btn--secondary touch-target"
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
                className="house-link"
              >
                Book a call
              </a>
              {!reduceMotion && (
                <button
                  type="button"
                  onClick={() => {
                    setAutoplay((on) => !on);
                    setEngaged(false);
                  }}
                  aria-pressed={autoplay}
                  className="house-link film-toggle touch-target"
                >
                  {autoplay ? (
                    <Pause className="size-4" aria-hidden />
                  ) : (
                    <Play className="size-4" aria-hidden />
                  )}
                  {autoplay ? "Pause slideshow" : "Play slideshow"}
                </button>
              )}
            </div>
          </div>
        </div>

        <ul className="projects-index" aria-label="All projects">
          {projects.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                aria-label={`Show ${item.cardTitle} project`}
                aria-current={index === carousel.index ? "true" : undefined}
                onClick={() => goToProject(index)}
              >
                <i style={{ background: toneOf(item.id) }} aria-hidden />
                <span className="projects-index__name">{item.cardTitle}</span>
                <span className="projects-index__note">
                  {item.valueTag}, {SHORT_STATUS[BUILD_FACTS[item.id].status]}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {demoOpen && (
        <Suspense fallback={null}>
          <ProjectDemo
            index={carousel.index}
            onClose={() => setDemoOpen(false)}
            onPrev={scrollPrev}
            onNext={scrollNext}
            onBook={() => {
              setDemoOpen(false);
              track("book_call_click", { source: "demo" });
              window.setTimeout(openBookingForm, 0);
            }}
          />
        </Suspense>
      )}
    </section>
  );
}
