import React from 'react';
import RegisterForm from '../features/auth/components/RegisterForm';
import { Code2 } from 'lucide-react';

export const Register: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-radial from-zinc-900 to-black px-4 py-12 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />

      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="flex flex-col items-center space-y-2">
          <div className="p-3 bg-primary/10 border border-primary/20 rounded-2xl text-primary">
            <Code2 className="h-10 w-10" />
          </div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Antigravity OJ</h1>
          <p className="text-sm text-muted-foreground">Start solving interactive algorithm problems</p>
        </div>

        <RegisterForm />
      </div>
    </div>
  );
};
export default Register;
