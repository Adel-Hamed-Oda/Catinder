import { useCallback, useEffect, useState } from 'react';
import CatStepLine from './CatStepLine';

const STEP_COUNTS = [4, 6, 8];

// Predefined well-spaced spawn slots on the left and right sides of the screen
const SPAWN_SLOTS = [
  { slotId: 'left-1', top: 14, left: 3 },
  { slotId: 'left-2', top: 30, left: 6 },
  { slotId: 'left-3', top: 48, left: 2 },
  { slotId: 'left-4', top: 66, left: 5 },
  { slotId: 'left-5', top: 82, left: 3 },
  { slotId: 'right-1', top: 18, left: 68 },
  { slotId: 'right-2', top: 34, left: 71 },
  { slotId: 'right-3', top: 52, left: 67 },
  { slotId: 'right-4', top: 70, left: 70 },
  { slotId: 'right-5', top: 86, left: 68 },
];

function createLineInFreeSlot(activeLines) {
  const occupiedSlots = new Set(activeLines.map((line) => line.slotId));
  const availableSlots = SPAWN_SLOTS.filter(
    (slot) => !occupiedSlots.has(slot.slotId)
  );

  if (availableSlots.length === 0) return null;

  const chosenSlot =
    availableSlots[Math.floor(Math.random() * availableSlots.length)];
  const stepCount = STEP_COUNTS[Math.floor(Math.random() * STEP_COUNTS.length)];
  const initialSide = Math.random() < 0.5 ? 'left' : 'right';

  return {
    id: `${Date.now()}-${chosenSlot.slotId}`,
    slotId: chosenSlot.slotId,
    top: chosenSlot.top,
    left: chosenSlot.left,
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

    const spawnNext = () => {
      setLines((prev) => {
        const nextLine = createLineInFreeSlot(prev);
        return nextLine ? [...prev, nextLine] : prev;
      });
    };

    // Wait 5s before spawning the first trail, then spawn every 3s
    const startTimer = setTimeout(() => {
      spawnNext();
      intervalId = setInterval(spawnNext, 3000);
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
