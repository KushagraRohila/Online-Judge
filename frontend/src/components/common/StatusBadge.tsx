import type { SubmissionStatus } from '../../types';
import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

interface StatusBadgeProps {
  status: SubmissionStatus;
  className?: string;
}

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  const labelMap: Record<SubmissionStatus, string> = {
    PENDING: 'Pending',
    RUNNING: 'Running',
    ACCEPTED: 'Accepted',
    WRONG_ANSWER: 'Wrong Answer',
    TIME_LIMIT_EXCEEDED: 'Time Limit Exceeded',
    MEMORY_LIMIT_EXCEEDED: 'Memory Limit Exceeded',
    RUNTIME_ERROR: 'Runtime Error',
    COMPILATION_ERROR: 'Compilation Error',
  };

  const getStyle = (s: SubmissionStatus) => {
    switch (s) {
      case 'ACCEPTED':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'WRONG_ANSWER':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case 'PENDING':
        return 'text-blue-400 bg-blue-500/10 border-blue-500/20 animate-pulse';
      case 'RUNNING':
        return 'text-sky-400 bg-sky-500/10 border-sky-500/20';
      case 'TIME_LIMIT_EXCEEDED':
      case 'MEMORY_LIMIT_EXCEEDED':
      case 'RUNTIME_ERROR':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'COMPILATION_ERROR':
        return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
      default:
        return 'text-gray-400 bg-gray-500/10 border-gray-500/20';
    }
  };

  const showLoader = status === 'PENDING' || status === 'RUNNING';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border shadow-sm',
        getStyle(status),
        className
      )}
    >
      {showLoader && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {labelMap[status] || status}
    </span>
  );
};
export default StatusBadge;
