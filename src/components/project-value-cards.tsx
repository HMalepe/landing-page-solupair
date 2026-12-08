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
  onSelect: (index: number) => void;
};

const TAG_ACCENTS = ["cyan", "purple", "magenta"] as const;

export function ProjectValueCards({ activeIndex, onSelect }: ProjectValueCardsProps) {
  return (
    <ul className="projects-value-cards" aria-label="Project highlights">
      {PROJECT_SHOWCASES.map((project, index) => (
        <li
          key={project.id}
          className={`projects-value-cards__item${index !== activeIndex ? " projects-value-cards__item--compact" : ""}`}
        >
          <button
            type="button"
            aria-label={`Show ${project.cardTitle} project`}
            aria-current={index === activeIndex ? "true" : undefined}
            onClick={() => onSelect(index)}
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
