import React, { useState } from 'react';
import { useUserSubmissions } from '../features/submissions/hooks';
import { SubmissionList } from '../features/submissions/components/SubmissionList';
import { TableSkeleton } from '../components/common/LoadingSkeletons';
import { ErrorState } from '../components/common/ErrorState';
import { History, Sparkles } from 'lucide-react';

export const Submissions: React.FC = () => {
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data: res, isLoading, error, refetch } = useUserSubmissions(page, limit);

  if (isLoading) {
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

  if (error) {
    return (
      <ErrorState
        title="Failed to load submissions"
        message={error.message || 'There was an issue fetching your submission log from the backend server.'}
        onRetry={refetch}
      />
    );
  }

  const submissions = res?.data || [];
  // Mock pagination totals since backend list lacks count elements
  const totalPages = submissions.length === limit ? page + 1 : page;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-sky-500/15 via-slate-900/80 to-slate-950/70 p-6 shadow-[0_20px_80px_rgba(2,6,23,0.35)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-primary/80">
              <Sparkles className="h-4 w-4" />
              Submission timeline
            </div>
            <h1 className="flex items-center gap-2 text-3xl font-black tracking-tight text-white">
              <History className="h-8 w-8 text-primary" />
              Submission History
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Review the state of every solution you sent and keep an eye on how each run evolved.
            </p>
          </div>
          <div className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white">
            {submissions.length} entries
          </div>
        </div>
      </div>

      <SubmissionList
        submissions={submissions}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={(p) => setPage(p)}
      />
    </div>
  );
};
export default Submissions;
