import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import { Button } from '../ui/Button';
import { Code2, LogOut, Sparkles, User as UserIcon } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 text-lg font-semibold text-white transition-opacity hover:opacity-90">
            <div className="rounded-xl border border-primary/25 bg-primary/10 p-2">
              <Code2 className="h-5 w-5 text-primary" />
            </div>
            <span className="hidden sm:inline">KodeEval</span>
          </Link>

          {user && (
            <nav className="hidden items-center gap-5 text-sm font-medium md:flex">
              {[
                ['Problems', '/problems'],
                ['Submissions', '/submissions'],
                ['Profile', '/profile'],
                ...(user?.role === 'ADMIN' ? [['Admin', '/admin']] : []),
              ].map(([label, path]) => (
                <Link
                  key={path}
                  to={path}
                  className={`transition-colors ${isActive(path) ? 'text-white' : 'text-muted-foreground hover:text-white'}`}
                >
                  {label}
                </Link>
              ))}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-white sm:flex">
                <UserIcon className="h-4 w-4 text-primary" />
                <span className="font-semibold">{user.username}</span>
                {user.role === 'ADMIN' && (
                  <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
                    Admin
                  </span>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="flex items-center gap-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost" size="sm">Login</Button>
              </Link>
              <Link to="/register">
                <Button size="sm" className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  Register
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
export default Navbar;
