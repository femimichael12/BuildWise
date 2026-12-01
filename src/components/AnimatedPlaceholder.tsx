import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export const DEFAULT_SEARCH_SUGGESTIONS: readonly string[] = [
  'Search for cement...',
  'Find building blocks...',
  'Search for iron rods...',
  'Find roofing sheets...',
  'Search for tiles and flooring...',
  'Discover building materials...',
  'Compare supplier prices...',
];

interface AnimatedPlaceholderProps {
  visible: boolean;
  paused: boolean;
  suggestions?: readonly string[];
  intervalMs?: number;
  className?: string;
}

export function AnimatedPlaceholder({
  visible,
  paused,
  suggestions = DEFAULT_SEARCH_SUGGESTIONS,
  intervalMs = 3000,
  className = 'pl-10 pr-4 text-sm',
}: AnimatedPlaceholderProps) {
  const [index, setIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (paused || !visible || shouldReduceMotion || suggestions.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % suggestions.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [paused, visible, shouldReduceMotion, suggestions.length, intervalMs]);

  if (!visible || suggestions.length === 0) {
    return null;
  }

  const activeText = suggestions[index % suggestions.length];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-[1] flex items-center border border-transparent select-none ${className}`}
    >
      <div className="relative h-5 w-full overflow-hidden">
        {shouldReduceMotion ? (
          <span className="absolute inset-0 flex items-center truncate text-[#7A818D]">
            {activeText}
          </span>
        ) : (
          <AnimatePresence initial={false} mode="sync">
            <motion.span
              key={index}
              initial={{ opacity: 0, x: -22 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 22 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 flex items-center truncate text-[#7A818D]"
            >
              {activeText}
            </motion.span>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
