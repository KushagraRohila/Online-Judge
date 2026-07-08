import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProblem, useProblems } from '../features/problems/hooks';
import { useCreateSubmission, useSubmissionDetails } from '../features/submissions/hooks';
import { CodeWorkspace } from '../features/problems/components/CodeWorkspace';
import { ProblemWorkspaceSkeleton } from '../components/common/LoadingSkeletons';
import { ErrorState } from '../components/common/ErrorState';
import type { Language } from '../types';

export const ProblemDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeSubmissionId, setActiveSubmissionId] = useState<string | null>(null);

  // Fetch Problem details
  const { data: problemRes, isLoading: loadingProblem, error: problemError } = useProblem(id || '');
  const { data: problemsRes, isLoading: loadingProblems } = useProblems(1, 100);

  // Handle submissions creation mutation
  const { mutateAsync: createSubmission, isPending: submittingCode } = useCreateSubmission();

  // Poll submission outcome details when activeSubmissionId is active
  const { data: submissionDetailRes } = useSubmissionDetails(activeSubmissionId || '');

  const fallbackProblem = problemsRes?.data?.find((entry) => entry.id === id || entry.slug === id);

  if (loadingProblem || loadingProblems) {
    return <ProblemWorkspaceSkeleton />;
  }

  if (problemError || (!problemRes && !fallbackProblem)) {
    return (
      <div className="p-6">
        <ErrorState
          title="Problem not found"
          message={problemError?.message || 'We could not fetch details for this problem from the backend.'}
          onRetry={() => navigate('/problems')}
        />
      </div>
    );
  }

  const problem = problemRes?.data ?? fallbackProblem;

  if (!problem) {
    return (
      <div className="p-6">
        <ErrorState
          title="Problem not available"
          message="The selected problem could not be loaded right now."
          onRetry={() => navigate('/problems')}
        />
      </div>
    );
  }

  const handleSubmit = async (language: Language, code: string) => {
    if (!id) return { id: '' };
    
    // Clear previous submission result
    setActiveSubmissionId(null);

    // Call submit code API
    const response = await createSubmission({
      problemId: id,
      language,
      code,
    });

    if (response.success && response.data) {
      // Set the active submission ID to start the TanStack Query polling
      setActiveSubmissionId(response.data.id);
      return { id: response.data.id };
    }
    return { id: '' };
  };

  // Build the active submission results report
  const submissionResult = submissionDetailRes?.data
    ? {
        id: submissionDetailRes.data.id,
        status: submissionDetailRes.data.status,
        executionTime: submissionDetailRes.data.executionTime,
        memoryUsed: submissionDetailRes.data.memoryUsed,
        errorMessage: submissionDetailRes.data.errorMessage,
        passedTestCases: submissionDetailRes.data.passedTestCases,
        totalTestCases: 10, // Assuming 10 default test cases for frontend UI
      }
    : activeSubmissionId
    ? {
        status: 'PENDING' as const,
        passedTestCases: 0,
      }
    : null;

  return (
    <div className="-m-4 md:-m-6 lg:-m-8">
      <CodeWorkspace
        problem={problem}
        onBack={() => navigate('/problems')}
        onSubmit={handleSubmit}
        // Run code endpoint placeholder as requested
        onRun={async (lang, code) => {
          // Fake run simulation
          setActiveSubmissionId('run-placeholder');
          console.log(`Simulated running code in ${lang}:\n${code}`);
          return new Promise((resolve) => {
            setTimeout(() => {
              setActiveSubmissionId(null);
              resolve(true);
            }, 1000);
          });
        }}
        submissionResult={submissionResult}
        isSubmitting={submittingCode}
      />
    </div>
  );
};
export default ProblemDetails;