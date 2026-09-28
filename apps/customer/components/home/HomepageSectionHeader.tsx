import Link from "next/link";

interface HomepageSectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}

export default function HomepageSectionHeader({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "View All",
}: HomepageSectionHeaderProps) {
  return (
    <div className="relative mb-6">
      <div className="text-center">
        {eyebrow && (
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6F8075]">{eyebrow}</p>
        )}

        <h2 className="mt-2 font-['Plus_Jakarta_Sans'] text-2xl font-semibold text-[var(--color-text)] sm:text-3xl">
          {title}
        </h2>

        {description && (
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-[#6F8075]">{description}</p>
        )}
      </div>

      {href && (
        <div className="mt-4 flex justify-end">
          <Link
            href={href}
            className="
              group
              inline-flex
              items-center
              gap-1.5
              text-sm
              font-medium
              text-[var(--color-primary)]
              transition-colors
              hover:text-[var(--color-primary-hover)]
            "
          >
            <span>{linkLabel}</span>

            <span
              aria-hidden="true"
              className="
                transition-transform
                duration-200
                group-hover:translate-x-1
              "
            >
              →
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
