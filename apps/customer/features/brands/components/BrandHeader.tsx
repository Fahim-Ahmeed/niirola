interface BrandHeaderProps {
  title?: string;
  description?: string;
}

export default function BrandHeader({
  title = "Explore Brands",
  description = "Discover beauty products from the brands we offer at Niirola.",
}: BrandHeaderProps) {
  return (
    <header>
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-primary)]">
        Our Brands
      </p>

      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-text)] sm:text-3xl">
        {title}
      </h1>

      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#7A8A80] sm:text-base">{description}</p>
    </header>
  );
}
