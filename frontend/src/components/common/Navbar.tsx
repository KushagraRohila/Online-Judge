import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import { Button } from '../ui/Button';
import { Code2, LogOut, User as UserIcon } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-card/85 backdrop-blur">
      <div className="flex h-14 items-center justify-between px-6">
        {/* Left Section - Brand Logo */}
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center space-x-2 text-primary font-bold text-lg hover:opacity-90 transition-opacity">
            <Code2 className="h-6 w-6" />
            <span>Antigravity OJ</span>
          </Link>
          
          {user && (
            <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
              <Link
                to="/problems"
                className={`transition-colors hover:text-foreground/80 ${
                  isActive('/problems') ? 'text-foreground font-semibold' : 'text-muted-foreground'
                }`}
              >
                Problems
              </Link>
              <Link
                to="/submissions"
                className={`transition-colors hover:text-foreground/80 ${
                  isActive('/submissions') ? 'text-foreground font-semibold' : 'text-muted-foreground'
                }`}
              >
                Submissions
              </Link>
              <Link
                to="/profile"
                className={`transition-colors hover:text-foreground/80 ${
                  isActive('/profile') ? 'text-foreground font-semibold' : 'text-muted-foreground'
                }`}
              >
                Profile
              </Link>
            </nav>
          )}
        </div>

        {/* Right Section - User Auth details */}
        <div className="flex items-center space-x-4">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-foreground bg-muted/50 px-3 py-1.5 rounded-full border border-border">
                <UserIcon className="h-4 w-4 text-primary" />
                <span className="font-semibold">{user.username}</span>
                {user.role === 'ADMIN' && (
                  <span className="text-[10px] bg-primary/20 text-primary border border-primary/30 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                    Admin
                  </span>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="flex items-center gap-2 text-muted-foreground hover:text-destructive cursor-pointer hover:bg-destructive/10"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link to="/login">
                <Button variant="ghost" size="sm">Login</Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Register</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
export default Navbar;
