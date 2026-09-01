'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { useAdminAuth } from '../context/AdminAuthContext';

export default function AdminLoginForm() {
  const router = useRouter();
  const { login } = useAdminAuth();
  const searchParams = useSearchParams();

  const redirect = searchParams.get('redirect') || '/dashboard';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      await login({
        email: email.trim(),
        password,
      });

      router.replace(redirect);
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="admin-email" className="mb-2 block text-sm font-medium text-[#263A31]">
          Email
        </label>

        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="admin@example.com"
          required
          disabled={isSubmitting}
          className="w-full rounded-lg border border-[#D4DCD6] bg-white px-4 py-3 text-sm text-[#263A31] outline-none transition placeholder:text-[#9AA9A0] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F5F7F5]"
        />
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="admin-password" className="block text-sm font-medium text-[#263A31]">
            Password
          </label>

          <Link
            href="/forgot-password"
            className="text-xs font-medium text-[#1F5C45] transition hover:text-[#164536] hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter your password"
          required
          disabled={isSubmitting}
          className="w-full rounded-lg border border-[#D4DCD6] bg-white px-4 py-3 text-sm text-[#263A31] outline-none transition placeholder:text-[#9AA9A0] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F5F7F5]"
        />
      </div>

      {error ? (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex w-full items-center justify-center rounded-lg bg-[#1F5C45] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  );
}
