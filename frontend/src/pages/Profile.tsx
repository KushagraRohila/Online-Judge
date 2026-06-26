import React from 'react';
import { useUserStats } from '../features/profile/hooks';
import { useUserSubmissions } from '../features/submissions/hooks';
import { StatsDashboard } from '../features/profile/components/StatsDashboard';
import { CardSkeleton } from '../components/common/LoadingSkeletons';
import { ErrorState } from '../components/common/ErrorState';
import { UserCircle } from 'lucide-react';
import { useAuth } from '../store/AuthContext';

export const Profile: React.FC = () => {
  const { user } = useAuth();
  
  // Load stats details
  const { data: statsRes, isLoading: loadingStats, error: statsError, refetch: refetchStats } = useUserStats();
  
  // Load recent submissions list for user
  const { data: submissionsRes, isLoading: loadingSubmissions } = useUserSubmissions(1, 5);

  if (loadingStats || loadingSubmissions) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded w-1/4 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64 bg-muted rounded-xl animate-pulse" />
          <div className="h-64 bg-muted rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (statsError) {
    return (
      <ErrorState
        title="Failed to load user stats"
        message={statsError.message || 'There was an issue compiling your statistics dashboard.'}
        onRetry={refetchStats}
      />
    );
  }

  const stats = statsRes?.data || {
    totalSubmissions: 0,
    acceptedSubmissions: 0,
    acceptanceRate: 0,
    solvedCount: 0,
    difficultyDistribution: { EASY: 0, MEDIUM: 0, HARD: 0 },
    statusDistribution: {
      ACCEPTED: 0,
      WRONG_ANSWER: 0,
      TIME_LIMIT_EXCEEDED: 0,
      MEMORY_LIMIT_EXCEEDED: 0,
      RUNTIME_ERROR: 0,
      COMPILATION_ERROR: 0,
    },
  };

  const recentSubmissions = submissionsRes?.data || [];

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="flex items-center gap-4">
        <div className="p-2 bg-primary/10 border border-primary/20 text-primary rounded-2xl">
          <UserCircle className="h-10 w-10" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground mb-1">
            {user?.username || 'User Profile'}
          </h1>
          <p className="text-sm text-muted-foreground">
            Account: <span className="font-semibold text-foreground">{user?.email}</span> • Role: <span className="capitalize">{user?.role?.toLowerCase()}</span>
          </p>
        </div>
      </div>

      {/* Metrics and Recharts Dashboard */}
      <StatsDashboard stats={stats} recentSubmissions={recentSubmissions} />
    </div>
  );
};
export default Profile;
