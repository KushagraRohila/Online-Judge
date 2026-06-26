import React from 'react';
import RegisterForm from '../features/auth/components/RegisterForm';
import { Code2, Sparkles } from 'lucide-react';

export const Register: React.FC = () => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(139,92,246,0.28),_transparent_34%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.25),_transparent_30%)] px-4 py-12">
      <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0.03),transparent_40%,rgba(255,255,255,0.02))]" />
      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center gap-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="rounded-2xl border border-primary/25 bg-primary/10 p-3 shadow-[0_0_45px_rgba(139,92,246,0.18)]">
            <Code2 className="h-10 w-10 text-primary" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-primary/80">
              <Sparkles className="h-4 w-4" />
              Build your edge
            </div>
            <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl">KodeEval</h1>
            <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
              Join a refined coding arena with instant feedback, elegant submissions, and deep progress insights.
            </p>
          </div>
        </div>
        <RegisterForm />
      </div>
    </div>
  );
};
export default Register;
