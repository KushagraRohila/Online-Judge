import React from 'react';
import { useProblems } from '../features/problems/hooks';
import { useUserSubmissions } from '../features/submissions/hooks';
import { ProblemTable } from '../features/problems/components/ProblemTable';
import { TableSkeleton } from '../components/common/LoadingSkeletons';
import { ErrorState } from '../components/common/ErrorState';
import { BookOpen } from 'lucide-react';

export const Problems: React.FC = () => {
  const { data: problemsRes, isLoading: loadingProblems, error: problemsError, refetch } = useProblems(1, 100);
  const { data: submissionsRes } = useUserSubmissions(1, 100);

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
  const submissions = submissionsRes?.data || [];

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
      {/* Header metadata */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2 mb-2">
          <BookOpen className="h-8 w-8 text-primary" />
          Problem Set
        </h1>
        <p className="text-sm text-muted-foreground">
          Choose a challenge below, solve it in the editor, and submit to verify test cases.
        </p>
      </div>

      {/* Problems list component table */}
      <ProblemTable
        problems={problems}
        solvedIds={solvedIds}
        attemptedIds={filteredAttemptedIds}
      />
    </div>
  );
};
export default Problems;
