import type { Difficulty } from '../../types';
import { cn } from '../../lib/utils';

interface DifficultyBadgeProps {
  difficulty: Difficulty;
  className?: string;
}

export const DifficultyBadge = ({ difficulty, className }: DifficultyBadgeProps) => {
  const styles = {
    EASY: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    MEDIUM: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    HARD: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border',
        styles[difficulty] || 'text-gray-400 bg-gray-500/10 border-gray-500/20',
        className
      )}
    >
      {difficulty}
    </span>
  );
};
