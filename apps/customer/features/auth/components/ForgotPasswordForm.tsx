"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

import { forgotPassword } from "../services/auth.service";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setMessage("");
    setError("");
    setIsLoading(true);

    try {
      const result = await forgotPassword(email);

      setMessage(result.message);
      setEmail("");
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Unable to process your request. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Email */}
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#1F2923]">
          Email address
        </label>

        <input
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          required
          disabled={isLoading}
          className="
            w-full
            rounded-xl
            border
            border-[#D4DCD6]
            bg-white
            px-4
            py-3.5
            text-sm
            text-[#1F2923]
            outline-none
            transition-all
            duration-200
            placeholder:text-[#9AA69F]
            focus:border-[#2F6B4F]
            focus:ring-2
            focus:ring-[#2F6B4F]/10
            disabled:cursor-not-allowed
            disabled:bg-[#F7F8F5]
          "
        />
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="
            rounded-xl
            border
            border-red-100
            bg-red-50
            px-4
            py-3
            text-sm
            leading-6
            text-red-600
          "
        >
          {error}
        </div>
      )}

      {/* Success */}
      {message && (
        <div
          role="status"
          className="
            rounded-xl
            border
            border-[#CFE0D6]
            bg-[#F1F7F3]
            px-4
            py-3
            text-sm
            leading-6
            text-[#2F6B4F]
          "
        >
          {message}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="
          w-full
          rounded-xl
          border
          border-[#2F6B4F]
          bg-[#2F6B4F]
          px-5
          py-3.5
          text-sm
          font-semibold
          text-white
          transition-all
          duration-200
          hover:bg-[#24543E]
          disabled:cursor-not-allowed
          disabled:border-[#D4DCD6]
          disabled:bg-[#E6EBE7]
          disabled:text-[#6F8075]
        "
      >
        {isLoading ? "Sending reset link..." : "Send reset link"}
      </button>

      {/* Back to Login */}
      <p className="pt-2 text-center text-sm text-[#6F8075]">
        Remember your password?{" "}
        <Link
          href="/login"
          className="
            font-semibold
            text-[#2F6B4F]
            transition-colors
            duration-200
            hover:text-[#24543E]
          "
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
