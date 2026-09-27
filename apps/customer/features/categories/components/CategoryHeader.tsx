interface CategoryHeaderProps {
  eyebrow?: string;
  title?: string;
  description?: string;
}

export default function CategoryHeader({
  eyebrow = "Explore",
  title = "Categories",
  description = "Explore our beauty and skincare collections and find products that match your needs.",
}: CategoryHeaderProps) {
  return (
    <header className="mb-8 sm:mb-10">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-primary)]">
        {eyebrow}
      </p>

      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-text)] sm:text-3xl">
        {title}
      </h1>

      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#7A8A80] sm:text-base">{description}</p>
    </header>
  );
}
