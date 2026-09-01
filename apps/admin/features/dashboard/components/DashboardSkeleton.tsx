export default function DashboardSkeleton() {
  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
      {/* ======================================================
          HEADER SKELETON
          ====================================================== */}

      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="h-7 w-40 animate-pulse rounded-lg bg-[#E8F1EC]" />

          <div className="h-4 w-64 animate-pulse rounded bg-[#F3F7F4]" />
        </div>

        <div className="h-10 w-24 animate-pulse rounded-lg bg-[#E8F1EC]" />
      </section>

      {/* ======================================================
          OVERVIEW CARDS SKELETON
          ====================================================== */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="rounded-2xl border border-[#DDE8E1] bg-white p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3">
                <div className="h-4 w-24 animate-pulse rounded bg-[#F3F7F4]" />

                <div className="h-8 w-20 animate-pulse rounded-lg bg-[#E8F1EC]" />
              </div>

              <div className="h-10 w-10 animate-pulse rounded-xl bg-[#E8F1EC]" />
            </div>

            <div className="mt-5 h-3 w-28 animate-pulse rounded bg-[#F3F7F4]" />
          </div>
        ))}
      </section>

      {/* ======================================================
          ALERTS SKELETON
          ====================================================== */}

      <section className="rounded-2xl border border-[#DDE8E1] bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 animate-pulse rounded-xl bg-[#F4EEDF]" />

          <div className="space-y-2">
            <div className="h-4 w-32 animate-pulse rounded bg-[#F3F7F4]" />

            <div className="h-3 w-52 animate-pulse rounded bg-[#F3F7F4]" />
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <div className="h-10 animate-pulse rounded-xl bg-[#F8FAF9]" />
          <div className="h-10 animate-pulse rounded-xl bg-[#F8FAF9]" />
        </div>
      </section>

      {/* ======================================================
          REVENUE + ORDER STATS
          ====================================================== */}

      <section className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        {/* Revenue */}

        <div className="rounded-2xl border border-[#DDE8E1] bg-white p-5">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-5 w-36 animate-pulse rounded bg-[#E8F1EC]" />

              <div className="h-3 w-52 animate-pulse rounded bg-[#F3F7F4]" />
            </div>

            <div className="h-9 w-24 animate-pulse rounded-lg bg-[#F3F7F4]" />
          </div>

          <div className="mt-8 h-64 animate-pulse rounded-xl bg-[#F8FAF9]" />
        </div>

        {/* Order Stats */}

        <div className="rounded-2xl border border-[#DDE8E1] bg-white p-5">
          <div className="space-y-2">
            <div className="h-5 w-32 animate-pulse rounded bg-[#E8F1EC]" />

            <div className="h-3 w-44 animate-pulse rounded bg-[#F3F7F4]" />
          </div>

          <div className="mt-8 flex items-center justify-center">
            <div className="h-52 w-52 animate-pulse rounded-full bg-[#F3F7F4]" />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-10 animate-pulse rounded-lg bg-[#F8FAF9]" />
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================
          RECENT ORDERS + CUSTOMERS
          ====================================================== */}

      <section className="grid gap-6 xl:grid-cols-2">
        {/* Recent Orders */}

        <div className="rounded-2xl border border-[#DDE8E1] bg-white p-5">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-5 w-32 animate-pulse rounded bg-[#E8F1EC]" />

              <div className="h-3 w-44 animate-pulse rounded bg-[#F3F7F4]" />
            </div>

            <div className="h-8 w-20 animate-pulse rounded-lg bg-[#F3F7F4]" />
          </div>

          <div className="mt-6 space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4 rounded-xl border border-[#EEF2EF] p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-[#E8F1EC]" />

                  <div className="min-w-0 space-y-2">
                    <div className="h-3 w-28 animate-pulse rounded bg-[#F3F7F4]" />

                    <div className="h-3 w-20 animate-pulse rounded bg-[#F3F7F4]" />
                  </div>
                </div>

                <div className="h-5 w-16 shrink-0 animate-pulse rounded bg-[#E8F1EC]" />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Customers */}

        <div className="rounded-2xl border border-[#DDE8E1] bg-white p-5">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-5 w-36 animate-pulse rounded bg-[#E8F1EC]" />

              <div className="h-3 w-48 animate-pulse rounded bg-[#F3F7F4]" />
            </div>

            <div className="h-8 w-20 animate-pulse rounded-lg bg-[#F3F7F4]" />
          </div>

          <div className="mt-6 space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-3 rounded-xl border border-[#EEF2EF] p-3"
              >
                <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-[#E8F1EC]" />

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-3 w-32 animate-pulse rounded bg-[#F3F7F4]" />

                  <div className="h-3 w-44 animate-pulse rounded bg-[#F3F7F4]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================
          INVENTORY + REVIEWS
          ====================================================== */}

      <section className="grid gap-6 xl:grid-cols-2">
        {/* Inventory */}

        <div className="rounded-2xl border border-[#DDE8E1] bg-white p-5">
          <div className="space-y-2">
            <div className="h-5 w-36 animate-pulse rounded bg-[#E8F1EC]" />

            <div className="h-3 w-48 animate-pulse rounded bg-[#F3F7F4]" />
          </div>

          <div className="mt-6 space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index}>
                <div className="mb-2 flex items-center justify-between gap-4">
                  <div className="h-3 w-28 animate-pulse rounded bg-[#F3F7F4]" />

                  <div className="h-3 w-12 animate-pulse rounded bg-[#F3F7F4]" />
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-[#F3F7F4]">
                  <div className="h-full w-2/5 animate-pulse rounded-full bg-[#E8F1EC]" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Reviews */}

        <div className="rounded-2xl border border-[#DDE8E1] bg-white p-5">
          <div className="space-y-2">
            <div className="h-5 w-32 animate-pulse rounded bg-[#E8F1EC]" />

            <div className="h-3 w-44 animate-pulse rounded bg-[#F3F7F4]" />
          </div>

          <div className="mt-6 flex items-center gap-6">
            <div className="h-24 w-24 shrink-0 animate-pulse rounded-full bg-[#F4F1E8]" />

            <div className="flex-1 space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="h-3 w-8 animate-pulse rounded bg-[#F3F7F4]" />

                  <div className="h-2 flex-1 animate-pulse rounded-full bg-[#F3F7F4]" />

                  <div className="h-3 w-6 animate-pulse rounded bg-[#F3F7F4]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
