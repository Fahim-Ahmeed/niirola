"use client";

import { useMergeGuestCartMutation } from "@/store/api/cartApi";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";

import GoogleLoginButton from "./GoogleLoginButton";

import { registerSchema } from "../validators/auth.validators";
import { registerUser } from "../services/auth.service";
import { useAuth } from "../context/AuthContext";

type FormErrors = {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

type FormData = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type PasswordStrength = "Weak" | "Medium" | "Strong" | "";

export default function RegisterForm() {
  const router = useRouter();

  const { googleLogin } = useAuth();

  const [mergeGuestCartMutation] = useMergeGuestCartMutation();

  const [errors, setErrors] = useState<FormErrors>({});

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [password, setPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");

  const [serverError, setServerError] = useState("");

  /* =====================================================
     REDIRECT DESTINATION
  ===================================================== */

  const getRedirectPath = () => {
    const redirect = new URLSearchParams(window.location.search).get("redirect");

    if (!redirect || !redirect.startsWith("/")) {
      return "/";
    }

    return redirect;
  };

  /* =====================================================
     FORM DATA
  ===================================================== */

  const getFormData = (form: HTMLFormElement): FormData => {
    const formData = new FormData(form);

    return {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      confirmPassword: String(formData.get("confirmPassword") ?? ""),
    };
  };

  /* =====================================================
     PASSWORD STRENGTH
  ===================================================== */

  const getPasswordStrength = (value: string): PasswordStrength => {
    if (!value) {
      return "";
    }

    const hasMinimumLength = value.length >= 8;
    const hasLetter = /[A-Za-z]/.test(value);
    const hasNumber = /[0-9]/.test(value);

    if (hasMinimumLength && hasLetter && hasNumber) {
      return "Strong";
    }

    if (value.length >= 8 && (hasLetter || hasNumber)) {
      return "Medium";
    }

    return "Weak";
  };

  const passwordStrength = getPasswordStrength(password);

  /* =====================================================
     FIELD VALIDATION
  ===================================================== */

  const validateField = (field: keyof FormData, data: FormData) => {
    const result = registerSchema.safeParse(data);

    if (result.success) {
      setErrors((previous) => ({
        ...previous,
        [field]: undefined,
      }));

      return;
    }

    const fieldError = result.error.issues.find((issue) => issue.path[0] === field);

    setErrors((previous) => ({
      ...previous,
      [field]: fieldError?.message,
    }));
  };

  /* =====================================================
     BLUR VALIDATION
  ===================================================== */

  const handleBlur = (event: ChangeEvent<HTMLInputElement>) => {
    const form = event.currentTarget.form;

    if (!form) {
      return;
    }

    const field = event.target.name as keyof FormData;

    const data = getFormData(form);

    validateField(field, data);

    if (field === "password" && data.confirmPassword) {
      validateField("confirmPassword", data);
    }
  };

  /* =====================================================
     PASSWORD CHANGE
  ===================================================== */

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
  };

  /* =====================================================
     GOOGLE SIGN UP
  ===================================================== */

  const handleGoogleSignup = async (credential: string) => {
    setSuccessMessage("");
    setServerError("");

    if (!acceptedTerms) {
      setServerError(
        "Please accept the Terms & Conditions and Privacy Policy before continuing with Google."
      );

      return;
    }

    setIsLoading(true);

    try {
      /*
       * Google authentication creates/authenticates
       * the customer first.
       */
      await googleLogin(credential);

      /*
       * If a guest cart exists, the backend merges it
       * into the authenticated customer's cart.
       *
       * The backend is responsible for reading and
       * clearing the guestCartId cookie.
       */
      await mergeGuestCartMutation().unwrap();

      const redirectPath = getRedirectPath();

      setSuccessMessage("Google account connected successfully. Redirecting...");

      setTimeout(() => {
        router.push(redirectPath);
      }, 500);
    } catch (error) {
      console.error("GOOGLE SIGN UP FAILED:", error);

      if (error instanceof Error) {
        setServerError(error.message);
      } else {
        setServerError("Unable to continue with Google. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  /* =====================================================
     SUBMIT
  ===================================================== */

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSuccessMessage("");
    setServerError("");

    const data = getFormData(event.currentTarget);

    const result = registerSchema.safeParse(data);

    if (!result.success) {
      const newErrors: FormErrors = {};

      for (const issue of result.error.issues) {
        const field = issue.path[0];

        if (field === "name") {
          newErrors.name = issue.message;
        }

        if (field === "email") {
          newErrors.email = issue.message;
        }

        if (field === "password") {
          newErrors.password = issue.message;
        }

        if (field === "confirmPassword") {
          newErrors.confirmPassword = issue.message;
        }
      }

      setErrors(newErrors);

      return;
    }

    if (!acceptedTerms) {
      setServerError("Please accept the Terms & Conditions and Privacy Policy.");

      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      const response = await registerUser({
        name: result.data.name,
        email: result.data.email,
        password: result.data.password,
      });

      console.log("REGISTRATION SUCCESS");
      console.log(response);

      const redirectPath = getRedirectPath();

      const loginUrl =
        redirectPath === "/" ? "/login" : `/login?redirect=${encodeURIComponent(redirectPath)}`;

      setSuccessMessage("Account created successfully!");

      setTimeout(() => {
        router.push(loginUrl);
      }, 1500);
    } catch (error) {
      console.error("REGISTRATION FAILED", error);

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
      {/* =================================================
          GOOGLE SIGN UP
      ================================================= */}

      <div className="w-full">
        <GoogleLoginButton
          onSuccess={handleGoogleSignup}
          onError={() => {
            setServerError("Unable to continue with Google. Please try again.");
          }}
        />
      </div>

      {/* =================================================
          DIVIDER
      ================================================= */}

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-[#E3E8E4]" />

        <span className="text-xs text-[#9AA8A0]">OR</span>

        <div className="h-px flex-1 bg-[#E3E8E4]" />
      </div>

      {/* =================================================
          NAME
      ================================================= */}

      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-medium text-[var(--color-text)]">
          Full name
        </label>

        <input
          id="name"
          name="name"
          type="text"
          placeholder="Enter your full name"
          onBlur={handleBlur}
          disabled={isLoading}
          className={`w-full rounded-xl border bg-white px-4 py-3.5 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[#9AA8A0] focus:ring-2 ${
            errors.name
              ? "border-red-400 focus:border-red-400 focus:ring-red-100"
              : "border-[#DCE3DE] focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]/10"
          } disabled:cursor-not-allowed disabled:bg-[#F4F6F4]`}
        />

        {errors.name && <p className="mt-2 text-xs leading-5 text-red-600">{errors.name}</p>}
      </div>

      {/* =================================================
          EMAIL
      ================================================= */}

      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-[var(--color-text)]">
          Email address
        </label>

        <input
          id="email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          onBlur={handleBlur}
          disabled={isLoading}
          className={`w-full rounded-xl border bg-white px-4 py-3.5 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[#9AA8A0] focus:ring-2 ${
            errors.email
              ? "border-red-400 focus:border-red-400 focus:ring-red-100"
              : "border-[#DCE3DE] focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]/10"
          } disabled:cursor-not-allowed disabled:bg-[#F4F6F4]`}
        />

        {errors.email && <p className="mt-2 text-xs leading-5 text-red-600">{errors.email}</p>}
      </div>

      {/* =================================================
          PASSWORD
      ================================================= */}

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-medium text-[var(--color-text)]"
        >
          Password
        </label>

        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Create a password"
            autoComplete="new-password"
            onChange={handlePasswordChange}
            onBlur={handleBlur}
            disabled={isLoading}
            className={`w-full rounded-xl border bg-white px-4 py-3.5 pr-20 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[#9AA8A0] focus:ring-2 ${
              errors.password
                ? "border-red-400 focus:border-red-400 focus:ring-red-100"
                : "border-[#DCE3DE] focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]/10"
            } disabled:cursor-not-allowed disabled:bg-[#F4F6F4]`}
          />

          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            disabled={isLoading}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-medium text-[#6F8075] transition hover:bg-[#F1F4F1] hover:text-[var(--color-primary)] disabled:cursor-not-allowed"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        {/* Password Requirements */}

        <div className="mt-3 space-y-1.5 text-xs">
          <p className={password.length >= 8 ? "text-[var(--color-primary)]" : "text-[#9AA8A0]"}>
            {password.length >= 8 ? "✓" : "•"} At least 8 characters
          </p>

          <p
            className={/[A-Za-z]/.test(password) ? "text-[var(--color-primary)]" : "text-[#9AA8A0]"}
          >
            {/[A-Za-z]/.test(password) ? "✓" : "•"} At least one letter
          </p>

          <p className={/[0-9]/.test(password) ? "text-[var(--color-primary)]" : "text-[#9AA8A0]"}>
            {/[0-9]/.test(password) ? "✓" : "•"} At least one number
          </p>
        </div>

        {/* Password Strength */}

        {password && (
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-[#7A8A81]">Password strength</span>

            <span
              className={`text-xs font-semibold ${
                passwordStrength === "Strong"
                  ? "text-[var(--color-primary)]"
                  : passwordStrength === "Medium"
                    ? "text-amber-600"
                    : "text-red-600"
              }`}
            >
              {passwordStrength}
            </span>
          </div>
        )}

        {errors.password && (
          <p className="mt-2 text-xs leading-5 text-red-600">{errors.password}</p>
        )}
      </div>

      {/* =================================================
          CONFIRM PASSWORD
      ================================================= */}

      <div>
        <label
          htmlFor="confirmPassword"
          className="mb-2 block text-sm font-medium text-[var(--color-text)]"
        >
          Confirm password
        </label>

        <div className="relative">
          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm your password"
            autoComplete="new-password"
            onBlur={handleBlur}
            disabled={isLoading}
            className={`w-full rounded-xl border bg-white px-4 py-3.5 pr-20 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[#9AA8A0] focus:ring-2 ${
              errors.confirmPassword
                ? "border-red-400 focus:border-red-400 focus:ring-red-100"
                : "border-[#DCE3DE] focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]/10"
            } disabled:cursor-not-allowed disabled:bg-[#F4F6F4]`}
          />

          <button
            type="button"
            onClick={() => setShowConfirmPassword((value) => !value)}
            disabled={isLoading}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-medium text-[#6F8075] transition hover:bg-[#F1F4F1] hover:text-[var(--color-primary)] disabled:cursor-not-allowed"
          >
            {showConfirmPassword ? "Hide" : "Show"}
          </button>
        </div>

        {errors.confirmPassword && (
          <p className="mt-2 text-xs leading-5 text-red-600">{errors.confirmPassword}</p>
        )}
      </div>

      {/* =================================================
          TERMS
      ================================================= */}

      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => setAcceptedTerms(event.target.checked)}
            disabled={isLoading}
            className="mt-1 h-4 w-4 rounded border-[#C9D4CD] accent-[var(--color-primary)]"
          />

          <span className="text-xs leading-5 text-[#6F8075]">
            I agree to the{" "}
            <a
              href="#"
              className="font-medium text-[var(--color-text)] underline decoration-[#C8D2CB] underline-offset-2 transition hover:text-[var(--color-primary)]"
            >
              Terms & Conditions
            </a>{" "}
            and{" "}
            <a
              href="#"
              className="font-medium text-[var(--color-text)] underline decoration-[#C8D2CB] underline-offset-2 transition hover:text-[var(--color-primary)]"
            >
              Privacy Policy
            </a>
            .
          </span>
        </label>
      </div>

      {/* =================================================
          SERVER ERROR
      ================================================= */}

      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-600"
        >
          {serverError}
        </div>
      )}

      {/* =================================================
          SUCCESS MESSAGE
      ================================================= */}

      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-[#D5E4DA] bg-[#F0F6F2] px-4 py-3 text-sm leading-6 text-[var(--color-primary)]"
        >
          {successMessage}
        </div>
      )}

      {/* =================================================
          SUBMIT
      ================================================= */}

      <button
        type="submit"
        disabled={isLoading}
        className="
          w-full
          rounded-xl
          bg-[var(--color-primary)]
          px-5
          py-3.5
          text-sm
          font-medium
          text-white
          transition-all
          duration-200
          hover:bg-[#24543E]
          active:scale-[0.99]
          disabled:cursor-not-allowed
          disabled:bg-[#DDE4DF]
          disabled:text-[#7A8A81]
        "
      >
        {isLoading ? "Creating account..." : "Create Account"}
      </button>

      {/* =================================================
          LOGIN LINK
      ================================================= */}

      <p className="text-center text-sm text-[#7A8A81]">
        Already have an account?{" "}
        <a
          href="/login"
          className="font-semibold text-[var(--color-text)] transition-colors hover:text-[var(--color-primary)]"
        >
          Sign in
        </a>
      </p>
    </form>
  );
}
