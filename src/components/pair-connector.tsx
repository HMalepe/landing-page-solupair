/** The violet line that joins a problem to its fix: a rounded step, or a small elbow on phones. */
export function PairConnector() {
  return (
    <>
      <svg className="pair-line pair-line--step" viewBox="0 0 80 36" aria-hidden>
        <path pathLength={1} d="M2 10H30a8 8 0 0 1 8 8a8 8 0 0 0 8 8H78" />
      </svg>
      <svg className="pair-line pair-line--elbow" viewBox="0 0 36 24" aria-hidden>
        <path pathLength={1} d="M6 2v6a8 8 0 0 0 8 8h20" />
      </svg>
    </>
  );
}
