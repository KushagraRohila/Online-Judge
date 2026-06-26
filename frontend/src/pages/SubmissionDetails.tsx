import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSubmissionDetails } from '../features/submissions/hooks';
import { SubmissionDetailCard } from '../features/submissions/components/SubmissionDetailCard';
import { ErrorState } from '../components/common/ErrorState';
import { Loader2, ChevronLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const SubmissionDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: res, isLoading, error, refetch } = useSubmissionDetails(id || '');

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground font-medium">Fetching evaluation logs...</span>
        </div>
      </div>
    );
  }

  if (error || !res?.data) {
    return (
      <ErrorState
        title="Submission not found"
        message={error?.message || 'We could not load the results for this submission. It might not exist or you might not have permission to view it.'}
        onRetry={refetch}
      />
    );
  }

  const submission = res.data;

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/submissions')}
          className="flex items-center gap-1.5 cursor-pointer text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Submissions
        </Button>
      </div>

      {/* Detail panel */}
      <SubmissionDetailCard submission={submission} />
    </div>
  );
};
export default SubmissionDetails;
