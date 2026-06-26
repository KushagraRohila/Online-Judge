import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import { BookOpen, History, LayoutGrid, Settings2, ShieldAlert, UserCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();

  if (!user) return null;

  const links = [
    { name: 'Practice', path: '/problems', icon: BookOpen, description: 'Browse and solve problems' },
    { name: 'Submissions', path: '/submissions', icon: History, description: 'Track your recent runs' },
    { name: 'Profile', path: '/profile', icon: UserCircle, description: 'Your stats and account' },
  ];

  const adminLinks = [
    { name: 'Admin Studio', path: '/admin', icon: Settings2, description: 'Manage problems and test cases' },
  ];

  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 border-r border-white/10 bg-slate-950/60 p-4 lg:flex">
      <div className="flex w-full flex-col gap-3 rounded-3xl border border-white/10 bg-white/5 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-3 py-3">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-primary/80">
            <LayoutGrid className="h-3.5 w-3.5" />
            Workspace
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Jump to the most useful sections.</p>
        </div>

        <div className="space-y-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname.startsWith(link.path);

            return (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  'flex items-start gap-3 rounded-2xl border px-3 py-3 transition-all',
                  isActive
                    ? 'border-primary/25 bg-primary/10 text-primary shadow-[0_0_24px_rgba(139,92,246,0.18)]'
                    : 'border-transparent text-muted-foreground hover:border-white/10 hover:bg-white/5 hover:text-white'
                )}
              >
                <div className="rounded-xl border border-white/10 bg-white/5 p-2">
                  <Icon className={cn('h-4 w-4', isActive ? 'text-primary' : 'text-muted-foreground')} />
                </div>
                <div>
                  <div className="text-sm font-semibold">{link.name}</div>
                  <div className="text-xs text-muted-foreground">{link.description}</div>
                </div>
              </Link>
            );
          })}
        </div>

        {user.role === 'ADMIN' && (
          <div className="mt-auto space-y-2">
            <div className="flex items-center gap-2 px-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-amber-400/80">
              <ShieldAlert className="h-3.5 w-3.5" />
              Admin tools
            </div>
            {adminLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname.startsWith(link.path);

              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={cn(
                    'flex items-start gap-3 rounded-2xl border px-3 py-3 transition-all',
                    isActive
                      ? 'border-amber-500/25 bg-amber-500/10 text-amber-300'
                      : 'border-transparent text-muted-foreground hover:border-amber-500/20 hover:bg-amber-500/5 hover:text-amber-200'
                  )}
                >
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-2">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{link.name}</div>
                    <div className="text-xs text-muted-foreground">{link.description}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};
export default Sidebar;
