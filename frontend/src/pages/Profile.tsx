import React from 'react';
import { useUserStats } from '../features/profile/hooks';
import { useUserSubmissions } from '../features/submissions/hooks';
import { StatsDashboard } from '../features/profile/components/StatsDashboard';
import { CardSkeleton } from '../components/common/LoadingSkeletons';
import { ErrorState } from '../components/common/ErrorState';
import { Sparkles, UserCircle } from 'lucide-react';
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
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-emerald-500/15 via-slate-900/80 to-slate-950/70 p-6 shadow-[0_20px_80px_rgba(2,6,23,0.35)]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl border border-primary/25 bg-primary/10 p-3 text-primary shadow-[0_0_30px_rgba(139,92,246,0.18)]">
              <UserCircle className="h-10 w-10" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-primary/80">
                <Sparkles className="h-4 w-4" />
                Performance profile
              </div>
              <h1 className="text-3xl font-black tracking-tight text-white">
                {user?.username || 'User Profile'}
              </h1>
              <p className="text-sm text-muted-foreground">
                Account: <span className="font-semibold text-foreground">{user?.email}</span> • Role: <span className="capitalize">{user?.role?.toLowerCase()}</span>
              </p>
            </div>
          </div>
          <div className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white">
            {stats.solvedCount} problems solved
          </div>
        </div>
      </div>

      <StatsDashboard stats={stats} recentSubmissions={recentSubmissions} />
    </div>
  );
};
export default Profile;
