import LoginForm from "@/features/auth/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#f8f6f2]">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col lg:flex-row">
        {/* =========================
            Brand Panel
        ========================== */}

        <section className="relative hidden min-h-screen overflow-hidden bg-[#1f1b18] lg:flex lg:w-1/2">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(161,124,82,0.22),transparent_45%)]" />

          <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#c9a77c]">
                Niirola
              </p>

              <h1 className="mt-6 max-w-lg text-4xl font-semibold leading-tight text-white xl:text-5xl">
                Beauty that feels
                <span className="block text-[#c9a77c]">like you.</span>
              </h1>

              <p className="mt-6 max-w-md text-sm leading-7 text-stone-300">
                Discover thoughtfully selected beauty and personal care essentials, curated for your
                everyday routine.
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-[0.25em] text-stone-500">
                Niirola Beauty Care
              </p>

              <p className="mt-2 text-sm text-stone-400">
                Your beauty. Your confidence. Your choice.
              </p>
            </div>
          </div>
        </section>

        {/* =========================
            Login Panel
        ========================== */}

        <section className="flex min-h-screen w-full items-center justify-center px-5 py-10 sm:px-8 lg:w-1/2 lg:px-12 xl:px-20">
          <div className="w-full max-w-md">
            {/* Mobile Brand */}

            <div className="mb-10 text-center lg:hidden">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#a17c52]">
                Niirola
              </p>

              <h1 className="mt-3 text-2xl font-semibold text-stone-900">Beauty Care</h1>
            </div>

            {/* Heading */}

            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#a17c52]">
                Welcome back
              </p>

              <h2 className="text-3xl font-semibold tracking-tight text-stone-900">
                Sign in to your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-stone-500">
                Access your account, manage your orders, and continue your Niirola journey.
              </p>
            </div>

            {/* Form */}

            <LoginForm />
          </div>
        </section>
      </div>
    </main>
  );
}
