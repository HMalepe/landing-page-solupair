import { useEffect, useMemo, useRef, useState } from "react";
import { useMotionValue, useSpring } from "framer-motion";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Slider } from "@/components/ui/slider";
import { useDeviceProfile } from "@/hooks/use-device-profile";
import {
  ADD_ONS,
  computeQuoteRange,
  DEFAULT_QUOTE_SELECTION,
  EXTRA_PAGES_MAX,
  EXTRA_PAGES_MIN,
  formatZAR,
  PROJECT_TYPES,
  URGENCY_LEVELS,
  type AddOnId,
  type ProjectTypeId,
  type QuoteSelection,
  type UrgencyId,
} from "@/lib/quote-config";
import type { LeadFormQuotePrefill } from "@/components/lead-form";

type QuoteBuilderSectionProps = {
  onLockQuote: (quote: LeadFormQuotePrefill) => void;
};

function AnimatedZAR({ value, reduceMotion }: { value: number; reduceMotion: boolean }) {
  const motionValue = useMotionValue(value);
  const spring = useSpring(motionValue, { stiffness: 140, damping: 24, mass: 0.6 });
  const [display, setDisplay] = useState(() => formatZAR(value));

  useEffect(() => {
    if (reduceMotion) {
      setDisplay(formatZAR(value));
      motionValue.set(value);
      return;
    }
    motionValue.set(value);
  }, [value, reduceMotion, motionValue]);

  useEffect(() => {
    if (reduceMotion) return;
    const unsubscribe = spring.on("change", (latest) => {
      setDisplay(formatZAR(Math.round(latest)));
    });
    return unsubscribe;
  }, [spring, reduceMotion]);

  return <span className="quote-tag__figure">{display}</span>;
}

export function QuoteBuilderSection({ onLockQuote }: QuoteBuilderSectionProps) {
  const { prefersReducedMotion } = useDeviceProfile();
  const [selection, setSelection] = useState<QuoteSelection>(DEFAULT_QUOTE_SELECTION);

  const range = useMemo(() => computeQuoteRange(selection), [selection]);

  // The tag swings on its string when the price on it changes.
  const tagRef = useRef<HTMLDivElement>(null);
  const shown = useRef(range);
  useEffect(() => {
    const changed = shown.current.min !== range.min || shown.current.max !== range.max;
    shown.current = range;
    if (!changed || prefersReducedMotion) return;
    tagRef.current?.animate(
      { transform: ["rotate(0deg)", "rotate(-1.6deg)", "rotate(1deg)", "rotate(0deg)"] },
      { duration: 520, easing: "cubic-bezier(0.65, 0, 0.35, 1)" },
    );
  }, [range, prefersReducedMotion]);

  const setProjectType = (id: ProjectTypeId) =>
    setSelection((prev) => ({ ...prev, projectType: id }));
  const setExtraPages = (pages: number) => setSelection((prev) => ({ ...prev, extraPages: pages }));
  const setUrgency = (id: UrgencyId) => setSelection((prev) => ({ ...prev, urgency: id }));
  const toggleAddOns = (ids: string[]) =>
    setSelection((prev) => ({ ...prev, addOns: ids as AddOnId[] }));

  const handleLockQuote = () => {
    onLockQuote({ selection, range });
  };

  return (
    <section id="quote" aria-labelledby="quote-heading" className="house-wrap">
      <header className="page-intro">
        <h1 id="quote-heading" className="house-display house-h1">
          Build your estimate
        </h1>
        <p className="house-lede">
          Pick what you need and the price moves as you go. Nothing here locks you in.
        </p>
      </header>

      <div className="quote-grid">
        <div>
          <div className="quote-field house-rule">
            <h2 className="quote-label" id="quote-type-label">
              What are you building?
            </h2>
            <RadioGroup
              value={selection.projectType}
              onValueChange={(value) => setProjectType(value as ProjectTypeId)}
              className="gap-0"
              aria-labelledby="quote-type-label"
            >
              {PROJECT_TYPES.map((type) => (
                <label key={type.id} htmlFor={`quote-type-${type.id}`} className="quote-row">
                  <RadioGroupItem value={type.id} id={`quote-type-${type.id}`} />
                  <span>
                    <span className="quote-row__name">{type.label}</span>
                    <span className="quote-row__note">{type.description}</span>
                  </span>
                  <span className="quote-row__price">
                    {formatZAR(type.base.min)} – {formatZAR(type.base.max)}
                  </span>
                </label>
              ))}
            </RadioGroup>
          </div>

          <div className="quote-field house-rule">
            <h2 className="quote-label" id="quote-addons-label">
              Anything on top?
            </h2>
            <ToggleGroup
              type="multiple"
              value={selection.addOns}
              onValueChange={toggleAddOns}
              className="flex-col items-stretch gap-0"
              aria-labelledby="quote-addons-label"
            >
              {ADD_ONS.map((addOn) => (
                <ToggleGroupItem key={addOn.id} value={addOn.id} className="quote-row">
                  <span className="quote-row__box" aria-hidden />
                  <span className="quote-row__name">{addOn.label}</span>
                  <span className="quote-row__price">
                    + {formatZAR(addOn.delta.min)} – {formatZAR(addOn.delta.max)}
                  </span>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div className="quote-field house-rule">
            <h2 className="quote-label">
              Extra pages: <output htmlFor="quote-extra-pages">{selection.extraPages}</output>
            </h2>
            <Slider
              id="quote-extra-pages"
              min={EXTRA_PAGES_MIN}
              max={EXTRA_PAGES_MAX}
              step={1}
              value={[selection.extraPages]}
              onValueChange={([value]) => setExtraPages(value)}
              aria-label="Extra pages or sections"
              className="quote-slider"
            />
          </div>

          <div className="quote-field house-rule">
            <h2 className="quote-label" id="quote-urgency-label">
              How soon?
            </h2>
            <ToggleGroup
              type="single"
              value={selection.urgency}
              onValueChange={(value) => {
                if (value) setUrgency(value as UrgencyId);
              }}
              className="quote-times"
              aria-labelledby="quote-urgency-label"
            >
              {URGENCY_LEVELS.map((level) => (
                <ToggleGroupItem key={level.id} value={level.id} className="quote-time">
                  <span className="quote-row__name">{level.label}</span>
                  <span className="quote-row__note">
                    {level.description}
                    {level.multiplier > 1 && `, +${Math.round((level.multiplier - 1) * 100)}%`}
                  </span>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        </div>

        <div className="quote-tag" ref={tagRef}>
          <p>Your estimate, confirmed on the call</p>
          <p className="quote-tag__price" aria-hidden="true">
            <AnimatedZAR value={range.min} reduceMotion={prefersReducedMotion} />
            <span className="quote-tag__to">to</span>
            <AnimatedZAR value={range.max} reduceMotion={prefersReducedMotion} />
          </p>
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            Estimated range: {formatZAR(range.min)} to {formatZAR(range.max)}.
          </span>
          <button
            type="button"
            onClick={handleLockQuote}
            className="hero-btn hero-btn--primary touch-target"
          >
            Book a call with this estimate
          </button>
        </div>
      </div>
    </section>
  );
}
