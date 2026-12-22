import { useEffect, useRef } from "react";
import { PROJECT_SHOWCASES } from "@/components/project-showcases";
import { BUILD_FACTS, type BuildStatus } from "@/data/build-facts";

const SHORT_STATUS: Record<BuildStatus, string> = {
  live: "Live",
  shipped: "Delivered",
  own: "Own product",
  internal: "Own tool",
  concept: "Concept",
};

type ProjectValueCardsProps = {
  activeIndex: number;
  onSelect: (index: number, from?: DOMRect) => void;
};

/** Neighbours of the active chip tilt away and shrink, like a carousel turning. */
function coverflow(offset: number) {
  const d = Math.max(-3, Math.min(3, offset));
  return {
    "--tilt": `${d * -16}deg`,
    "--scale": String(1 - Math.abs(d) * 0.06),
  } as React.CSSProperties;
}

const TAG_ACCENTS = ["cyan", "purple", "magenta"] as const;

export function ProjectValueCards({ activeIndex, onSelect }: ProjectValueCardsProps) {
  const railRef = useRef<HTMLUListElement>(null);

  // Keep the active chip centred. Scrolls the rail only, never the page.
  useEffect(() => {
    const rail = railRef.current;
    const chip = rail?.children[activeIndex] as HTMLElement | undefined;
    if (!rail || !chip) return;
    rail.scrollTo({
      left: chip.offsetLeft - (rail.clientWidth - chip.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [activeIndex]);

  return (
    <ul ref={railRef} className="projects-value-cards" aria-label="Project highlights">
      {PROJECT_SHOWCASES.map((project, index) => (
        <li
          key={project.id}
          className={`projects-value-cards__item${index !== activeIndex ? " projects-value-cards__item--compact" : ""}`}
          style={coverflow(index - activeIndex)}
        >
          <button
            type="button"
            aria-label={`Show ${project.cardTitle} project`}
            aria-current={index === activeIndex ? "true" : undefined}
            onClick={(e) => onSelect(index, e.currentTarget.getBoundingClientRect())}
            className={`projects-value-card touch-target projects-reveal projects-reveal--value-card projects-value-card--${TAG_ACCENTS[index % TAG_ACCENTS.length]} ${
              index === activeIndex ? "projects-value-card--active" : ""
            }`}
            style={{ animationDelay: `${0.04 + index * 0.04}s` }}
          >
            <span className="projects-value-card__top">
              <span className="projects-value-card__tag">{project.valueTag}</span>
              {BUILD_FACTS[project.id] && (
                <span
                  className={`projects-value-card__status projects-value-card__status--${BUILD_FACTS[project.id].status}`}
                >
                  {SHORT_STATUS[BUILD_FACTS[project.id].status]}
                </span>
              )}
            </span>
            <span className="projects-value-card__title">{project.cardTitle}</span>
            <p className="projects-value-card__desc">{project.cardLine}</p>
          </button>
        </li>
      ))}
    </ul>
  );
}
