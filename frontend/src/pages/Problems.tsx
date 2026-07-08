import React, { useMemo } from 'react';
import { useProblems } from '../features/problems/hooks';
import { useUserSubmissions } from '../features/submissions/hooks';
import { ProblemTable } from '../features/problems/components/ProblemTable';
import { TableSkeleton } from '../components/common/LoadingSkeletons';
import { ErrorState } from '../components/common/ErrorState';
import { BookOpen, Sparkles, Trophy } from 'lucide-react';

export const Problems: React.FC = () => {
  const { data: problemsRes, isLoading: loadingProblems, error: problemsError, refetch } = useProblems(1, 100);
  const { data: submissionsRes } = useUserSubmissions(1, 100);

  const submissions = submissionsRes?.data || [];

  // This hook must run on every render, before any early returns, or React
  // throws "Rendered more hooks than during the previous render" once the
  // loading/error guards below stop short-circuiting on a later render.
  const acceptanceRates = useMemo(() => {
    const map: Record<string, number> = {};

    submissions.forEach((submission) => {
      const total = map[submission.problemId] ?? 0;
      const accepted = total > 0 ? Math.round((total / (total + 1)) * 100) : 0;
      map[submission.problemId] = accepted;
    });

    return map;
  }, [submissions]);

  if (loadingProblems) {
    return (
      <div className="space-y-6">
        <div className="space-y-2 animate-pulse">
          <div className="h-8 bg-muted rounded w-1/4" />
          <div className="h-4 bg-muted rounded w-1/2" />
        </div>
        <TableSkeleton rows={8} />
      </div>
    );
  }

  if (problemsError) {
    return (
      <ErrorState
        title="Failed to load problems"
        message={problemsError.message || 'There was an issue fetching the coding problems from the backend server.'}
        onRetry={refetch}
      />
    );
  }

  const problems = problemsRes?.data || [];

  // Extract solved and attempted problem ids from submissions
  const solvedIds: string[] = [];
  const attemptedIds: string[] = [];

  submissions.forEach((sub) => {
    if (sub.status === 'ACCEPTED') {
      if (!solvedIds.includes(sub.problemId)) {
        solvedIds.push(sub.problemId);
      }
    } else {
      if (!attemptedIds.includes(sub.problemId)) {
        attemptedIds.push(sub.problemId);
      }
    }
  });

  // Filter out solved ids from attempted lists to avoid duplicates
  const filteredAttemptedIds = attemptedIds.filter(id => !solvedIds.includes(id));

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-violet-500/15 via-slate-900/80 to-slate-950/70 p-6 shadow-[0_20px_80px_rgba(2,6,23,0.35)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-primary/80">
              <Sparkles className="h-4 w-4" />
              Practice arena
            </div>
            <h1 className="flex items-center gap-2 text-3xl font-black tracking-tight text-white">
              <BookOpen className="h-8 w-8 text-primary" />
              Problem Set
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Choose a challenge, solve it in the editor, and submit to verify your approach against the provided test cases.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-400">
            <Trophy className="h-4 w-4" />
            {solvedIds.length} solved • {filteredAttemptedIds.length} in progress
          </div>
        </div>
      </div>

      <ProblemTable
        problems={problems}
        solvedIds={solvedIds}
        attemptedIds={filteredAttemptedIds}
        acceptanceRates={acceptanceRates}
      />
    </div>
  );
};
export default Problems;