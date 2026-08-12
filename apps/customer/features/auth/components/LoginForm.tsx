"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "../context/AuthContext";
import { loginSchema } from "../validators/auth.validators";

type FormErrors = {
  email?: string;
  password?: string;
};

export default function LoginForm() {
  const router = useRouter();

  // Auth hook must be called at component level
  const { login } = useAuth();

  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setErrors({});
    setServerError("");
    setSuccessMessage("");

    const formData = new FormData(event.currentTarget);

    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    const result = loginSchema.safeParse({
      email,
      password,
    });

    if (!result.success) {
      const newErrors: FormErrors = {};

      for (const issue of result.error.issues) {
        const field = issue.path[0];

        if (field === "email") {
          newErrors.email = issue.message;
        }

        if (field === "password") {
          newErrors.password = issue.message;
        }
      }

      setErrors(newErrors);
      return;
    }

    setIsLoading(true);

    try {
      await login({
        email: result.data.email,
        password: result.data.password,
      });

      console.log("LOGIN SUCCESS");

      setSuccessMessage("Login successful. Redirecting...");

      setTimeout(() => {
        router.push("/");
      }, 800);
    } catch (error) {
      console.error("LOGIN FAILED", error);

      if (error instanceof Error) {
        setServerError(error.message);
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Email */}
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-stone-800">
          Email address
        </label>

        <input
          id="email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          disabled={isLoading}
          className={`w-full rounded-xl border bg-white px-4 py-3.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:ring-2 ${
            errors.email
              ? "border-red-400 focus:border-red-400 focus:ring-red-100"
              : "border-stone-200 focus:border-[#a17c52] focus:ring-[#a17c52]/10"
          } disabled:cursor-not-allowed disabled:bg-stone-100`}
        />

        {errors.email && <p className="mt-2 text-xs leading-5 text-red-600">{errors.email}</p>}
      </div>

      {/* Password */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="password" className="block text-sm font-medium text-stone-800">
            Password
          </label>

          <Link
            href="/forgot-password"
            className="text-xs font-medium text-stone-500 transition hover:text-[#a17c52]"
          >
            Forgot password?
          </Link>
        </div>

        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            autoComplete="current-password"
            disabled={isLoading}
            className={`w-full rounded-xl border bg-white px-4 py-3.5 pr-20 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:ring-2 ${
              errors.password
                ? "border-red-400 focus:border-red-400 focus:ring-red-100"
                : "border-stone-200 focus:border-[#a17c52] focus:ring-[#a17c52]/10"
            } disabled:cursor-not-allowed disabled:bg-stone-100`}
          />

          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            disabled={isLoading}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 disabled:cursor-not-allowed"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        {errors.password && (
          <p className="mt-2 text-xs leading-5 text-red-600">{errors.password}</p>
        )}
      </div>

      {/* Server Error */}
      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-600"
        >
          {serverError}
        </div>
      )}

      {/* Success */}
      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm leading-6 text-green-700"
        >
          {successMessage}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-xl bg-stone-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? "Signing you in..." : "Sign in"}
      </button>

      {/* Register */}
      <p className="pt-2 text-center text-sm text-stone-500">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-stone-900 transition hover:text-[#a17c52]"
        >
          Create an account
        </Link>
      </p>

      {/* Security note */}
      <p className="text-center text-[11px] leading-5 text-stone-400">
        Your account information is securely protected.
      </p>
    </form>
  );
}
