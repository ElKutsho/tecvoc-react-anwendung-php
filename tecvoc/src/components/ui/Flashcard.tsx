import type { ReactNode } from 'react';

interface Props {
  front: ReactNode;
  back: ReactNode;
  isFlipped: boolean;
  onFlip: () => void;
}

export function Flashcard({ front, back, isFlipped, onFlip }: Props) {
  return (
    <div
      className="w-full max-w-lg mx-auto cursor-pointer"
      style={{ perspective: '1200px' }}
      onClick={onFlip}
    >
      <div
        className="relative w-full min-h-[240px] sm:min-h-[320px] transition-transform duration-600 ease-in-out"
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          transitionDuration: '600ms',
        }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 rounded-2xl bg-dark-800 shadow-lg border border-dark-600 p-4 sm:p-8 flex flex-col items-center justify-center"
          style={{ backfaceVisibility: 'hidden' }}
        >
          {front}
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 rounded-2xl bg-dark-700 shadow-lg border border-accent-500/30 p-4 sm:p-8 flex flex-col items-center justify-center accent-glow"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          {back}
        </div>
      </div>
    </div>
  );
}
