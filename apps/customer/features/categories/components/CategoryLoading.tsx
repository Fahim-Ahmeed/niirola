import { Loader2 } from "lucide-react";

interface CategoryLoadingProps {
  label?: string;
}

export default function CategoryLoading({ label = "Loading category" }: CategoryLoadingProps) {
  return (
    <div
      className="flex min-h-[320px] items-center justify-center rounded-2xl border border-[#E5EAE7] bg-[var(--color-background)]"
      aria-label={label}
      role="status"
    >
      <Loader2 className="h-7 w-7 animate-spin text-[var(--color-primary)]" aria-hidden="true" />
    </div>
  );
}
