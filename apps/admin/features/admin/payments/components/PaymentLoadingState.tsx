export default function PaymentLoadingState() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <div className="min-w-[1100px]">
          <div className="grid grid-cols-9 gap-4 border-b border-[#E8EDEA] bg-[#F8FAF9] px-4 py-3">
            {Array.from({ length: 9 }).map((_, index) => (
              <div key={index} className="h-3 animate-pulse rounded bg-[#E1E7E2]" />
            ))}
          </div>

          <div className="divide-y divide-[#EEF1EF]">
            {Array.from({ length: 8 }).map((_, rowIndex) => (
              <div key={rowIndex} className="grid grid-cols-9 gap-4 px-4 py-5">
                {Array.from({ length: 9 }).map((_, columnIndex) => (
                  <div
                    key={columnIndex}
                    className={`h-4 animate-pulse rounded bg-[#EEF1EF] ${
                      columnIndex === 2 ? 'max-w-[180px]' : ''
                    }`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
