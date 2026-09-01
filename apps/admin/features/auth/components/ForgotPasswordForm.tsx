'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';

import { forgotPassword } from '../services/auth.service';

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setError('');
    setMessage('');
    setIsSubmitting(true);

    try {
      const response = await forgotPassword(email);

      setMessage(
        response.message ||
          'If an account exists with this email, a password reset link has been sent.',
      );

      setEmail('');
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to process your request. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="forgot-email" className="mb-2 block text-sm font-medium text-[#263A31]">
          Email
        </label>

        <input
          id="forgot-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="admin@example.com"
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

      {message ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-[#CFE1D7] bg-[#E8F1EC] px-4 py-3 text-sm text-[#1F5C45]"
        >
          {message}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex w-full items-center justify-center rounded-lg bg-[#1F5C45] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? 'Sending...' : 'Send reset link'}
      </button>

      <div className="text-center">
        <Link
          href="/login"
          className="text-sm font-medium text-[#1F5C45] transition hover:text-[#164536] hover:underline"
        >
          Back to sign in
        </Link>
      </div>
    </form>
  );
}
