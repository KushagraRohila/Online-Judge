import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import { ListTodo, History, UserCircle, ShieldAlert } from 'lucide-react';
import { cn } from '../../lib/utils';

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();

  if (!user) return null;

  const links = [
    { name: 'Problems', path: '/problems', icon: ListTodo },
    { name: 'Submissions', path: '/submissions', icon: History },
    { name: 'Profile', path: '/profile', icon: UserCircle },
  ];

  return (
    <aside className="w-64 hidden lg:flex flex-col border-r border-border bg-card shrink-0 h-[calc(100vh-3.5rem)] sticky top-14">
      <div className="flex-1 py-6 px-4 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname.startsWith(link.path);

          return (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group duration-150',
                isActive
                  ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent'
              )}
            >
              <Icon
                className={cn(
                  'h-5 w-5 transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                )}
              />
              <span>{link.name}</span>
            </Link>
          );
        })}
      </div>

      {user.role === 'ADMIN' && (
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-2.5 px-3 py-2 text-xs text-amber-500 bg-amber-500/10 border border-amber-500/20 rounded-lg">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <div className="font-semibold uppercase tracking-wider">Admin Workspace</div>
          </div>
        </div>
      )}
    </aside>
  );
};
export default Sidebar;
