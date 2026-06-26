import React, { useState } from 'react';
import { useUserSubmissions } from '../features/submissions/hooks';
import { SubmissionList } from '../features/submissions/components/SubmissionList';
import { TableSkeleton } from '../components/common/LoadingSkeletons';
import { ErrorState } from '../components/common/ErrorState';
import { History } from 'lucide-react';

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
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2 mb-2">
          <History className="h-8 w-8 text-primary" />
          Submission History
        </h1>
        <p className="text-sm text-muted-foreground">
          Track and review all solution submissions you've evaluated on the online judge.
        </p>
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
