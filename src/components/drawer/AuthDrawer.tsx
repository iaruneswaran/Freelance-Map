import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { X } from 'lucide-react';
import { freelancerService } from '@/services/freelancerService';
import type { UserSession } from '@/types/domain';

interface AuthDrawerProps {
  onClose: () => void;
  onAuthenticated: (session: UserSession) => void;
}

interface AuthFormValues {
  name: string;
  email: string;
  password: string;
}

export function AuthDrawer({ onClose, onAuthenticated }: AuthDrawerProps) {
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthFormValues>({
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: AuthFormValues) => {
    setSubmitting(true);
    try {
      const session = await freelancerService.signIn(
        values.email,
        mode === 'register' ? values.name : undefined
      );
      onAuthenticated(session);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-brand-border px-6 dark:border-brand-border-dark">
        <span className="text-sm font-semibold text-brand-primary dark:text-white">
          {mode === 'signin' ? 'Sign in' : 'Create account'}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login drawer"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-brand-surface hover:text-brand-primary dark:text-zinc-400 dark:hover:bg-brand-dark-surface dark:hover:text-white"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      <div className="thin-scroll flex-1 overflow-y-auto px-6 py-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-brand-primary dark:text-white">
              {mode === 'signin'
                ? 'Sign in to Pinwork'
                : 'Create your freelancer account'}
            </h1>
            <p className="mt-1.5 text-sm text-gray-500 dark:text-zinc-400">
              {mode === 'signin'
                ? 'Manage your profile and pin location on the community map.'
                : 'Add your location, skills, and availability to the map.'}
            </p>
          </div>

          {mode === 'register' && (
            <div>
              <label
                htmlFor="auth-name"
                className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
              >
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                placeholder="Alex Morgan"
                {...register('name', {
                  required: mode === 'register' ? 'Full name is required' : false,
                })}
                className="h-10 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white dark:focus:border-brand-accent-bright"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              placeholder="you@domain.com"
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^\S+@\S+\.\S+$/,
                  message: 'Enter a valid email address',
                },
              })}
              className="h-10 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white dark:focus:border-brand-accent-bright"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              placeholder="Minimum 6 characters"
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 6,
                  message: 'Password must be at least 6 characters',
                },
              })}
              className="h-10 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white dark:focus:border-brand-accent-bright"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="h-11 w-full rounded-lg bg-brand-accent text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60 dark:bg-brand-accent-bright dark:hover:bg-blue-500"
          >
            {submitting
              ? 'Continuing...'
              : mode === 'signin'
                ? 'Sign in'
                : 'Create account'}
          </button>

          <div className="border-t border-brand-border pt-4 text-center dark:border-brand-border-dark">
            <button
              type="button"
              onClick={() =>
                setMode((prev) => (prev === 'signin' ? 'register' : 'signin'))
              }
              className="text-sm font-medium text-gray-600 transition-colors hover:text-brand-primary dark:text-zinc-400 dark:hover:text-white"
            >
              {mode === 'signin'
                ? 'New here? Create a freelancer profile'
                : 'Already have an account? Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
