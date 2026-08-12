"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

type Status = "verifying" | "success" | "error";

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();

  const token = searchParams.get("token");

  const [status, setStatus] = useState<Status>("verifying");

  const [message, setMessage] = useState("Verifying your email address...");

  const requestStarted = useRef(false);

  useEffect(() => {
    if (!token) {
      return;
    }

    if (requestStarted.current) {
      return;
    }

    requestStarted.current = true;

    const verifyEmail = async () => {
      try {
        const response = await fetch(
          `${API_URL}/auth/verify-email?token=${encodeURIComponent(token)}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const result = await response.json();

        console.log("EMAIL VERIFICATION RESPONSE:", result);

        if (!response.ok) {
          throw new Error(result.message || "Email verification failed.");
        }

        setStatus("success");

        setMessage("Your email has been verified successfully.");
      } catch (error) {
        console.error("EMAIL VERIFICATION FAILED:", error);

        setStatus("error");

        if (error instanceof Error) {
          setMessage(error.message);
        } else {
          setMessage("Something went wrong during email verification.");
        }
      }
    };

    verifyEmail();
  }, [token]);

  const displayStatus: Status = token ? status : "error";

  const displayMessage = token ? message : "Verification token is missing or invalid.";

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
        {/* Brand */}
        <div className="mb-8">
          <p className="text-sm font-semibold tracking-[0.2em] text-stone-500">NIIROLA</p>

          <h1 className="mt-3 text-2xl font-semibold text-stone-900">Email Verification</h1>
        </div>

        {/* Status Icon */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-stone-100">
          {displayStatus === "verifying" && (
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-stone-300 border-t-stone-900" />
          )}

          {displayStatus === "success" && (
            <span className="text-3xl font-semibold text-green-600">✓</span>
          )}

          {displayStatus === "error" && (
            <span className="text-3xl font-semibold text-red-600">!</span>
          )}
        </div>

        {/* Message */}
        <p
          className={`text-sm leading-6 ${
            displayStatus === "success"
              ? "text-green-700"
              : displayStatus === "error"
                ? "text-red-600"
                : "text-stone-500"
          }`}
        >
          {displayMessage}
        </p>

        {/* Success */}
        {displayStatus === "success" && (
          <div className="mt-7 space-y-3">
            <Link
              href="/login"
              className="inline-flex w-full items-center justify-center rounded-xl bg-stone-900 px-5 py-3.5 text-sm font-medium text-white transition hover:bg-stone-800"
            >
              Continue to Login
            </Link>

            <p className="text-xs text-stone-400">Your account is now ready to use.</p>
          </div>
        )}

        {/* Error */}
        {displayStatus === "error" && (
          <div className="mt-7 space-y-3">
            <Link
              href="/login"
              className="inline-flex w-full items-center justify-center rounded-xl bg-stone-900 px-5 py-3.5 text-sm font-medium text-white transition hover:bg-stone-800"
            >
              Go to Login
            </Link>

            <Link
              href="/register"
              className="inline-flex w-full items-center justify-center rounded-xl border border-stone-200 px-5 py-3.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
            >
              Back to Register
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
