import { useCallback, useEffect, useState } from 'react';
import CatStepLine from './CatStepLine';

const STEP_COUNTS = [4, 6, 8];

function createRandomLine() {
  const stepCount = STEP_COUNTS[Math.floor(Math.random() * STEP_COUNTS.length)];
  const initialSide = Math.random() < 0.5 ? 'left' : 'right';

  // Spawn from either the left side or right side of the screen at a random height
  const fromRightSide = Math.random() < 0.5;
  const left = fromRightSide
    ? 64 + Math.random() * 18 // 64% - 82%
    : 1 + Math.random() * 18; // 1% - 19%
  const top = 8 + Math.random() * 82; // 8% - 90%

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    top,
    left,
    stepCount,
    initialSide,
  };
}

export default function CatStepSpawner() {
  const [lines, setLines] = useState([]);

  const handleLineDone = useCallback((id) => {
    setLines((prev) => prev.filter((line) => line.id !== id));
  }, []);

  useEffect(() => {
    let intervalId = null;

    // Wait 5s before spawning the first trail, then spawn every 3s
    const startTimer = setTimeout(() => {
      setLines((prev) => [...prev, createRandomLine()]);

      intervalId = setInterval(() => {
        setLines((prev) => [...prev, createRandomLine()]);
      }, 3000);
    }, 5000);

    return () => {
      clearTimeout(startTimer);
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="cat-step-spawner" aria-hidden="true">
      {lines.map((line) => (
        <CatStepLine
          key={line.id}
          id={line.id}
          top={line.top}
          left={line.left}
          stepCount={line.stepCount}
          initialSide={line.initialSide}
          onDone={handleLineDone}
        />
      ))}
    </div>
  );
}
