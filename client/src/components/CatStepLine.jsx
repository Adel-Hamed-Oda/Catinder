import { useEffect, useState } from 'react';

function PawIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      width="26"
      height="26"
      fill="currentColor"
      aria-hidden="true"
    >
      <ellipse cx="14" cy="18.5" rx="6.2" ry="5" />
      <ellipse cx="6.2" cy="12" rx="2.3" ry="3.1" transform="rotate(-22 6.2 12)" />
      <ellipse cx="11.2" cy="8.2" rx="2.4" ry="3.3" transform="rotate(-8 11.2 8.2)" />
      <ellipse cx="16.8" cy="8.2" rx="2.4" ry="3.3" transform="rotate(8 16.8 8.2)" />
      <ellipse cx="21.8" cy="12" rx="2.3" ry="3.1" transform="rotate(22 21.8 12)" />
    </svg>
  );
}

export default function CatStepLine({
  id,
  top,
  left,
  stepCount,
  initialSide,
  onDone,
}) {
  // First step is drawn instantly on mount
  const [visibleSteps, setVisibleSteps] = useState(1);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const timers = [];

    // Draw remaining steps every 0.5s
    for (let i = 2; i <= stepCount; i += 1) {
      timers.push(
        setTimeout(() => {
          setVisibleSteps(i);
        }, (i - 1) * 500)
      );
    }

    const lastStepTime = (stepCount - 1) * 500;

    // 3s after the steps finish drawing, fade the line away
    timers.push(
      setTimeout(() => {
        setFading(true);
      }, lastStepTime + 3000)
    );

    // Remove component from DOM once the 0.8s fade-out completes
    timers.push(
      setTimeout(() => {
        onDone(id);
      }, lastStepTime + 3800)
    );

    return () => {
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [id, stepCount, onDone]);

  return (
    <div
      className={`cat-step-line${fading ? ' cat-step-line-fade' : ''}`}
      style={{
        top: `${top}%`,
        left: `${left}%`,
        width: `${stepCount * 42}px`,
      }}
    >
      {Array.from({ length: stepCount }, (_, index) => {
        if (index >= visibleSteps) return null;

        const isInitialSide = index % 2 === 0;
        const side = isInitialSide
          ? initialSide
          : initialSide === 'left'
            ? 'right'
            : 'left';

        return (
          <span
            key={index}
            className={`cat-step cat-step-${side}`}
            style={{ left: `${index * 42}px` }}
          >
            <PawIcon />
          </span>
        );
      })}
    </div>
  );
}
