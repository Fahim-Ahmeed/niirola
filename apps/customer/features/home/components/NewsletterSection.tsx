"use client";

import { FormEvent, useState } from "react";

import type { StorefrontHomepageSection } from "@/providers/StorefrontSettingsProvider";

interface NewsletterSectionProps {
  section?: StorefrontHomepageSection;
}

export default function NewsletterSection({ section }: NewsletterSectionProps) {
  const [email, setEmail] = useState("");

  const content = section?.content;
  const appearance = section?.appearance;
  const typography = section?.typography;

  const eyebrow = content?.subHeading || "Stay Connected";
  const title = content?.heading || "Get beauty updates from Niroola";
  const description =
    content?.description || "Subscribe for product launches, special offers, and beauty updates.";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim()) {
      return;
    }

    // Newsletter subscription backend integration can be added later.
    setEmail("");
  };

  const surfaceStyle: React.CSSProperties = {
    backgroundColor: appearance?.backgroundColor || "var(--color-secondary)",
    borderColor: appearance?.borderColor,
    borderWidth: appearance?.borderWidth !== undefined ? `${appearance.borderWidth}px` : undefined,
    borderStyle:
      appearance?.borderWidth !== undefined && appearance.borderWidth > 0 ? "solid" : undefined,
    borderRadius:
      appearance?.borderRadius !== undefined ? `${appearance.borderRadius}px` : undefined,
    color: appearance?.textColor || "#FFFFFF",
  };

  const headingColor = appearance?.headingColor || appearance?.textColor || "#FFFFFF";

  const bodyColor = appearance?.textColor || "#FFFFFF";

  return (
    <section className="py-8 md:py-12">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden" style={surfaceStyle}>
          <div className="px-4 py-10 sm:px-6 md:py-12 lg:px-8">
            <div
              className="mx-auto max-w-2xl text-center"
              style={{
                textAlign: typography?.headingAlign || "center",
              }}
            >
              <p
                className="font-medium uppercase tracking-[0.2em]"
                style={{
                  color: headingColor,
                  fontSize: typography?.subHeadingSize
                    ? `${typography.subHeadingSize}px`
                    : undefined,
                  fontWeight: typography?.subHeadingWeight
                    ? Number(typography.subHeadingWeight)
                    : undefined,
                }}
              >
                {eyebrow}
              </p>

              <h2
                className="mt-3 font-['Plus_Jakarta_Sans'] text-2xl font-semibold sm:text-3xl"
                style={{
                  color: headingColor,
                  fontSize: typography?.headingSize ? `${typography.headingSize}px` : undefined,
                  fontWeight: typography?.headingWeight
                    ? Number(typography.headingWeight)
                    : undefined,
                  textAlign: typography?.headingAlign || "center",
                }}
              >
                {title}
              </h2>

              <p
                className="mt-3"
                style={{
                  color: bodyColor,
                  fontSize: typography?.bodySize ? `${typography.bodySize}px` : undefined,
                  fontWeight: typography?.bodyWeight ? Number(typography.bodyWeight) : undefined,
                  textAlign: typography?.bodyAlign || "center",
                  lineHeight: typography?.lineHeight,
                  opacity: appearance?.textColor ? 1 : 0.7,
                }}
              >
                {description}
              </p>

              <form
                onSubmit={handleSubmit}
                className="mx-auto mt-6 flex max-w-lg flex-col gap-3 sm:flex-row"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>

                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email"
                  required
                  className="
                    min-w-0
                    flex-1
                    rounded-xl
                    border
                    border-white/15
                    bg-white
                    px-4
                    py-3
                    text-sm
                    text-[var(--color-text)]
                    outline-none
                    placeholder:text-[#8A968F]
                    focus:border-[var(--color-primary)]
                    focus:ring-2
                    focus:ring-[var(--color-primary)]/20
                  "
                />

                <button
                  type="submit"
                  className="
                    rounded-xl
                    px-6
                    py-3
                    text-sm
                    font-medium
                    text-white
                    transition
                    hover:opacity-90
                    focus:outline-none
                    focus:ring-2
                    focus:ring-[var(--color-primary)]
                    focus:ring-offset-2
                  "
                  style={{
                    backgroundColor: "var(--color-button)",
                  }}
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
