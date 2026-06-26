import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, type RegisterInput } from '../api';
import { useRegister } from '../hooks';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Link } from 'react-router-dom';
import { User as UserIcon, Mail, KeyRound } from 'lucide-react';

export const RegisterForm: React.FC = () => {
  const { mutate: registerUser, isPending, error } = useRegister();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = (data: RegisterInput) => {
    registerUser(data);
  };

  return (
    <Card className="w-full max-w-md border-white/10 bg-slate-900/70 shadow-[0_25px_80px_rgba(2,6,23,0.35)] backdrop-blur-xl">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl text-center font-bold tracking-tight">Create Account</CardTitle>
        <CardDescription className="text-center">
          Join us to solve coding problems and track progress
        </CardDescription>
      </CardHeader>
      
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          {error && (
            <div className="p-3 text-xs font-medium text-destructive bg-destructive/10 border border-destructive/20 rounded-md">
              {error.message || 'Registration failed. Try a different username/email.'}
            </div>
          )}

          {/* Username input field */}
          <div className="space-y-2">
            <label htmlFor="username" className="text-sm font-medium text-foreground flex items-center gap-2">
              <UserIcon className="h-4 w-4 text-muted-foreground" />
              Username
            </label>
            <Input
              id="username"
              type="text"
              placeholder="johndoe"
              error={!!errors.username}
              {...register('username')}
            />
            {errors.username && (
              <p className="text-xs text-destructive font-medium">{errors.username.message}</p>
            )}
          </div>

          {/* Email input field */}
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium text-foreground flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              Email
            </label>
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              error={!!errors.email}
              {...register('email')}
            />
            {errors.email && (
              <p className="text-xs text-destructive font-medium">{errors.email.message}</p>
            )}
          </div>

          {/* Password input field */}
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium text-foreground flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-muted-foreground" />
              Password
            </label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              error={!!errors.password}
              {...register('password')}
            />
            {errors.password && (
              <p className="text-xs text-destructive font-medium">{errors.password.message}</p>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex flex-col space-y-4">
          <Button type="submit" className="w-full font-semibold cursor-pointer" isLoading={isPending}>
            Create Account
          </Button>
          <div className="text-sm text-center text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline font-semibold">
              Sign in
            </Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
};
export default RegisterForm;
