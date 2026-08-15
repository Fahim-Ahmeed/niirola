"use client";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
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
  const [errors, setErrors] = useState<FormErrors>({});

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [password, setPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");

  const [serverError, setServerError] = useState("");

  // -----------------------------
  // Get Form Data
  // -----------------------------

  const getFormData = (form: HTMLFormElement): FormData => {
    const formData = new FormData(form);

    return {
      name: String(formData.get("name") ?? ""),

      email: String(formData.get("email") ?? ""),

      password: String(formData.get("password") ?? ""),

      confirmPassword: String(formData.get("confirmPassword") ?? ""),
    };
  };

  // -----------------------------
  // Password Strength
  // -----------------------------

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

  // -----------------------------
  // Field Validation
  // -----------------------------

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

  // -----------------------------
  // Blur Validation
  // -----------------------------

  const handleBlur = (event: ChangeEvent<HTMLInputElement>) => {
    const form = event.currentTarget.form;

    if (!form) {
      return;
    }

    const field = event.target.name as keyof FormData;

    const data = getFormData(form);

    validateField(field, data);

    // If password changes and
    // confirm password already exists,
    // validate confirmation again.
    if (field === "password" && data.confirmPassword) {
      validateField("confirmPassword", data);
    }
  };

  // -----------------------------
  // Password Change
  // -----------------------------

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
  };
  // -----------------------------
  // Google Sign Up / Login
  // -----------------------------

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
      await googleLogin(credential);

      setSuccessMessage("Google account connected successfully. Redirecting...");

      setTimeout(() => {
        router.push("/");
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
  // -----------------------------
  // Submit
  // -----------------------------

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSuccessMessage("");
    setServerError("");

    const data = getFormData(event.currentTarget);

    // Frontend validation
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

    // Terms validation
    if (!acceptedTerms) {
      setServerError("Please accept the Terms & Conditions and Privacy Policy.");

      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      // Send only the fields
      // required by the backend.
      const response = await registerUser({
        name: result.data.name,
        email: result.data.email,
        password: result.data.password,
      });

      console.log("REGISTRATION SUCCESS");

      console.log(response);

      setSuccessMessage("Account created successfully!");
      setTimeout(() => {
        router.push("/login");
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
      {/* =========================
      Continue with Google
  ========================== */}
      <div className="w-full">
        <GoogleLogin
          onSuccess={(credentialResponse) => {
            if (!credentialResponse.credential) {
              setServerError("Google authentication failed. Please try again.");
              return;
            }

            handleGoogleSignup(credentialResponse.credential);
          }}
          onError={() => {
            setServerError("Unable to continue with Google. Please try again.");
          }}
          useOneTap={false}
          width={400}
        />
      </div>
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-stone-200" />

        <span className="text-xs text-stone-400">OR</span>

        <div className="h-px flex-1 bg-stone-200" />
      </div>
      {/* =========================
          Name
      ========================== */}

      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-medium text-stone-800">
          Full name
        </label>

        <input
          id="name"
          name="name"
          type="text"
          placeholder="Enter your full name"
          onBlur={handleBlur}
          className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:ring-2 ${
            errors.name
              ? "border-red-400 focus:border-red-400 focus:ring-red-100"
              : "border-stone-200 focus:border-stone-900 focus:ring-stone-100"
          }`}
        />

        {errors.name && <p className="mt-2 text-xs text-red-600">{errors.name}</p>}
      </div>

      {/* =========================
          Email
      ========================== */}

      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-stone-800">
          Email address
        </label>

        <input
          id="email"
          name="email"
          type="email"
          placeholder="you@example.com"
          onBlur={handleBlur}
          className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:ring-2 ${
            errors.email
              ? "border-red-400 focus:border-red-400 focus:ring-red-100"
              : "border-stone-200 focus:border-stone-900 focus:ring-stone-100"
          }`}
        />

        {errors.email && <p className="mt-2 text-xs text-red-600">{errors.email}</p>}
      </div>

      {/* =========================
          Password
      ========================== */}

      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium text-stone-800">
          Password
        </label>

        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Create a password"
            onChange={handlePasswordChange}
            onBlur={handleBlur}
            className={`w-full rounded-xl border bg-white px-4 py-3 pr-20 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:ring-2 ${
              errors.password
                ? "border-red-400 focus:border-red-400 focus:ring-red-100"
                : "border-stone-200 focus:border-stone-900 focus:ring-stone-100"
            }`}
          />

          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-stone-500 hover:text-stone-900"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        {/* Password Requirements */}

        <div className="mt-3 space-y-1.5 text-xs">
          <p className={password.length >= 8 ? "text-green-600" : "text-stone-400"}>
            {password.length >= 8 ? "✓" : "•"} At least 8 characters
          </p>

          <p className={/[A-Za-z]/.test(password) ? "text-green-600" : "text-stone-400"}>
            {/[A-Za-z]/.test(password) ? "✓" : "•"} At least one letter
          </p>

          <p className={/[0-9]/.test(password) ? "text-green-600" : "text-stone-400"}>
            {/[0-9]/.test(password) ? "✓" : "•"} At least one number
          </p>
        </div>

        {/* Password Strength */}

        {password && (
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-stone-500">Password strength</span>

            <span
              className={`text-xs font-semibold ${
                passwordStrength === "Strong"
                  ? "text-green-600"
                  : passwordStrength === "Medium"
                    ? "text-yellow-600"
                    : "text-red-600"
              }`}
            >
              {passwordStrength}
            </span>
          </div>
        )}

        {errors.password && <p className="mt-2 text-xs text-red-600">{errors.password}</p>}
      </div>

      {/* =========================
          Confirm Password
      ========================== */}

      <div>
        <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium text-stone-800">
          Confirm password
        </label>

        <div className="relative">
          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm your password"
            onBlur={handleBlur}
            className={`w-full rounded-xl border bg-white px-4 py-3 pr-20 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:ring-2 ${
              errors.confirmPassword
                ? "border-red-400 focus:border-red-400 focus:ring-red-100"
                : "border-stone-200 focus:border-stone-900 focus:ring-stone-100"
            }`}
          />

          <button
            type="button"
            onClick={() => setShowConfirmPassword((value) => !value)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-stone-500 hover:text-stone-900"
          >
            {showConfirmPassword ? "Hide" : "Show"}
          </button>
        </div>

        {errors.confirmPassword && (
          <p className="mt-2 text-xs text-red-600">{errors.confirmPassword}</p>
        )}
      </div>

      {/* =========================
          Terms
      ========================== */}

      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => setAcceptedTerms(event.target.checked)}
            className="mt-1 h-4 w-4 rounded border-stone-300"
          />

          <span className="text-xs leading-5 text-stone-500">
            I agree to the{" "}
            <a href="#" className="font-medium text-stone-900 underline underline-offset-2">
              Terms & Conditions
            </a>{" "}
            and{" "}
            <a href="#" className="font-medium text-stone-900 underline underline-offset-2">
              Privacy Policy
            </a>
            .
          </span>
        </label>
      </div>

      {/* =========================
          Server Error
      ========================== */}

      {serverError && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{serverError}</p>
      )}

      {/* =========================
          Success Message
      ========================== */}

      {successMessage && (
        <p className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-600">{successMessage}</p>
      )}

      {/* =========================
          Submit
      ========================== */}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-xl bg-stone-900 px-5 py-3.5 text-sm font-medium text-white transition hover:bg-stone-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? "Creating account..." : "Create Account"}
      </button>

      {/* =========================
          Login Link
      ========================== */}

      <p className="text-center text-sm text-stone-500">
        Already have an account?{" "}
        <a href="/login" className="font-semibold text-stone-900 hover:underline">
          Sign in
        </a>
      </p>
    </form>
  );
}
