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
      <p
        className="
          text-xs
          font-semibold
          uppercase
          tracking-[0.14em]
        "
        style={{
          color: "var(--color-primary)",
        }}
      >
        {eyebrow}
      </p>

      <h1
        className="
          mt-1.5
          text-2xl
          font-semibold
          leading-tight
          tracking-tight
          sm:text-3xl
        "
        style={{
          color: "var(--color-text)",
        }}
      >
        {title}
      </h1>

      <p
        className="
          mt-3
          w-full
          text-sm
          leading-6
          sm:text-base
          sm:leading-7
        "
        style={{
          color: "#7A8A80",
        }}
      >
        {description}
      </p>
    </header>
  );
}
