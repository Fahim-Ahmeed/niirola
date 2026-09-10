'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { resetPassword } from '../services/auth.service';

export default function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setError('');

    if (!token) {
      setError('Invalid or missing password reset token.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password.length > 128) {
      setError('Password must not exceed 128 characters.');
      return;
    }

    if (!/[A-Za-z]/.test(password)) {
      setError('Password must contain at least one letter.');
      return;
    }

    if (!/[0-9]/.test(password)) {
      setError('Password must contain at least one number.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);

    try {
      await resetPassword({
        token,
        password,
      });

      router.replace('/login?reset=success');
    } catch (error) {
      setError(
        error instanceof Error ? error.message : 'Unable to reset your password. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div className="space-y-5">
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          This password reset link is invalid or incomplete.
        </div>

        <Link
          href="/forgot-password"
          className="flex w-full items-center justify-center rounded-lg bg-[#1F5C45] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#164536]"
        >
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="new-password" className="mb-2 block text-sm font-medium text-[#263A31]">
          New password
        </label>

        <input
          id="new-password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter your new password"
          required
          minLength={6}
          disabled={isSubmitting}
          className="w-full rounded-lg border border-[#D4DCD6] bg-white px-4 py-3 text-sm text-[#263A31] outline-none transition placeholder:text-[#9AA9A0] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F5F7F5]"
        />
      </div>

      <div>
        <label htmlFor="confirm-password" className="mb-2 block text-sm font-medium text-[#263A31]">
          Confirm password
        </label>

        <input
          id="confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          placeholder="Confirm your new password"
          required
          minLength={6}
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
        {isSubmitting ? 'Resetting...' : 'Reset password'}
      </button>
    </form>
  );
}
