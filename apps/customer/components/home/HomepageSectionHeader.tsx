import Link from "next/link";

interface HomepageSectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;

  headingColor?: string;
  eyebrowColor?: string;
  descriptionColor?: string;

  headingSize?: number;
  headingWeight?: string;
  headingAlign?: "left" | "center" | "right";

  subHeadingSize?: number;
  subHeadingWeight?: string;

  bodySize?: number;
  bodyWeight?: string;
  bodyAlign?: "left" | "center" | "right";

  lineHeight?: number;
}

export default function HomepageSectionHeader({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "View All",

  headingColor,
  eyebrowColor,
  descriptionColor,

  headingSize,
  headingWeight,
  headingAlign = "center",

  subHeadingSize,
  subHeadingWeight,

  bodySize,
  bodyWeight,
  bodyAlign = "center",

  lineHeight,
}: HomepageSectionHeaderProps) {
  return (
    <div className="relative mb-6">
      <div
        className="text-center"
        style={{
          textAlign: headingAlign,
        }}
      >
        {eyebrow && (
          <p
            className="font-medium uppercase tracking-[0.2em] text-[#6F8075]"
            style={{
              color: eyebrowColor,
              fontSize: subHeadingSize ? `${subHeadingSize}px` : undefined,
              fontWeight: subHeadingWeight ? Number(subHeadingWeight) : undefined,
            }}
          >
            {eyebrow}
          </p>
        )}

        <h2
          className="mt-2 font-['Plus_Jakarta_Sans'] text-2xl font-semibold text-[var(--color-text)] sm:text-3xl"
          style={{
            color: headingColor,
            fontSize: headingSize ? `${headingSize}px` : undefined,
            fontWeight: headingWeight ? Number(headingWeight) : undefined,
            textAlign: headingAlign,
          }}
        >
          {title}
        </h2>

        {description && (
          <p
            className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-[#6F8075]"
            style={{
              color: descriptionColor,
              fontSize: bodySize ? `${bodySize}px` : undefined,
              fontWeight: bodyWeight ? Number(bodyWeight) : undefined,
              textAlign: bodyAlign,
              lineHeight,
            }}
          >
            {description}
          </p>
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
