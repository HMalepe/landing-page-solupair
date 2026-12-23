import { track } from "@vercel/analytics";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  DemoViewContext,
  PROJECT_SHOWCASES,
  PROJECT_TRY_LINKS,
  SITE_PROJECT_IDS,
  type DemoView,
} from "@/components/project-showcases";
import { BUILD_FACTS, statusLabel } from "@/data/build-facts";
import { useDeviceProfile } from "@/hooks/use-device-profile";

const STEP_MS = 6500;

type Props = {
  index: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onBook: () => void;
};

/** A guided look at one project: the real preview, large, with the story told in three steps. */
export function ProjectDemo({ index, onClose, onPrev, onNext, onBook }: Props) {
  const project = PROJECT_SHOWCASES[index];
  const facts = BUILD_FACTS[project.id];
  const tryLink = PROJECT_TRY_LINKS[project.id];
  const liveUrl = facts?.liveUrl ?? tryLink?.url;
  const liveLabel = facts?.liveUrl ? "View live site" : tryLink?.label;
  const isSite = SITE_PROJECT_IDS.includes(project.id);
  const { prefersReducedMotion } = useDeviceProfile();

  const steps = [
    { title: "The problem", body: project.before },
    { title: "What we built", body: project.intervention },
    facts?.result
      ? { title: "The result", body: facts.result }
      : { title: "How it works for you", body: project.explainer.body },
  ];

  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovering, setHovering] = useState(false);
  const [view, setView] = useState<DemoView>("both");

  // New project: start the story again.
  useEffect(() => {
    setStep(0);
    setView("both");
    track("demo_open", { project: project.id });
  }, [project.id]);

  // Websites show desktop, then phone, then both, so the three steps each have a picture.
  useEffect(() => {
    if (isSite) setView((["desktop", "phone", "both"] as const)[step]);
  }, [isSite, step, project.id]);

  const running = playing && !hovering && !prefersReducedMotion;
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setStep((s) => (s + 1) % steps.length), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [running, step, steps.length]);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="project-demo max-h-[94dvh] w-[96vw] max-w-6xl gap-0 overflow-y-auto border-glass bg-[var(--bg-deep)] p-0 text-foreground sm:rounded-2xl">
        <DialogTitle className="sr-only">{project.name} demo</DialogTitle>
        <DialogDescription className="sr-only">
          A guided look at {project.name}: the problem, what we built and how it works.
        </DialogDescription>

        <div className="grid lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <div className="project-demo__stage relative p-3 sm:p-5">
            <div className="h-[21rem] overflow-hidden rounded-xl sm:h-[28rem] lg:h-[min(66dvh,38rem)]">
              <DemoViewContext.Provider value={view}>
                <project.Preview isActive />
              </DemoViewContext.Provider>
            </div>
            {isSite && (
              <div className="project-demo__views" role="group" aria-label="Choose a view">
                {(["desktop", "phone", "both"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={view === option}
                    onClick={() => {
                      setView(option);
                      setPlaying(false);
                    }}
                    className="touch-target"
                  >
                    {option === "both" ? "Both" : option === "desktop" ? "Desktop" : "Phone"}
                  </button>
                ))}
              </div>
            )}
          </div>

          <aside
            className="project-demo__story flex flex-col gap-4 p-5 sm:p-6 lg:p-7"
            onPointerEnter={() => setHovering(true)}
            onPointerLeave={() => setHovering(false)}
          >
            <div className="flex items-center justify-between gap-3 font-mono text-[11px] tracking-[0.18em] text-text-soft">
              <span>
                {String(index + 1).padStart(2, "0")} /{" "}
                {String(PROJECT_SHOWCASES.length).padStart(2, "0")}
              </span>
              <span className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous project"
                  className="project-demo__icon touch-target"
                >
                  <ChevronLeft className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next project"
                  className="project-demo__icon touch-target"
                >
                  <ChevronRight className="size-4" aria-hidden />
                </button>
              </span>
            </div>

            <div>
              {facts && (
                <span className={`build-status-chip build-status-chip--${facts.status}`}>
                  {facts.status === "live" && <i className="build-status-chip__dot" aria-hidden />}
                  {statusLabel(facts)}
                </span>
              )}
              <h3 className="mt-2 font-display text-3xl font-black tracking-tight sm:text-4xl">
                {project.name}
              </h3>
              <p className="mt-1 text-sm text-text-soft">{project.cardLine}</p>
            </div>

            <ol className="project-demo__steps" aria-label="How it works">
              {steps.map((item, i) => (
                <li key={item.title} data-active={i === step}>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(i);
                      setPlaying(false);
                    }}
                    aria-current={i === step ? "step" : undefined}
                    className="project-demo__step"
                  >
                    <span className="project-demo__step-title">
                      <span className="project-demo__step-no">{i + 1}</span>
                      {item.title}
                    </span>
                    <span className="project-demo__step-body">{item.body}</span>
                    {i === step && running && (
                      <span
                        key={`${project.id}-${step}`}
                        className="project-demo__progress"
                        style={{ animationDuration: `${STEP_MS}ms` }}
                        aria-hidden
                      />
                    )}
                  </button>
                </li>
              ))}
            </ol>

            {facts?.dataNote && <p className="projects-data-note">{facts.dataNote}</p>}

            <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
              {liveUrl && (
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${liveLabel}: ${project.name} (opens in a new tab)`}
                  onClick={() => track("project_live_click", { project: project.id })}
                  className="hero-btn hero-btn--primary touch-target inline-flex"
                >
                  <span>{liveLabel}</span>
                  <ArrowUpRight className="size-4" aria-hidden />
                </a>
              )}
              <button
                type="button"
                onClick={onBook}
                className="hero-btn hero-btn--secondary touch-target inline-flex"
              >
                <span>Book a call</span>
              </button>
              {!prefersReducedMotion && (
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? "Pause the walkthrough" : "Play the walkthrough"}
                  className="project-demo__icon touch-target ml-auto"
                >
                  {playing ? (
                    <Pause className="size-4" aria-hidden />
                  ) : (
                    <Play className="size-4" aria-hidden />
                  )}
                </button>
              )}
            </div>
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  );
}
