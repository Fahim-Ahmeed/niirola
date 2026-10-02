"use client";

import { useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { sanitizeHtml } from "@/utils/sanitizeHtml";

interface ProductDescriptionAccordionProps {
  description: string;
  titleColor?: string | null;
  descriptionColor?: string | null;
}

interface DescriptionSection {
  title: string;
  content: string;
}

function parseDescription(description: string): {
  intro: string;
  sections: DescriptionSection[];
} {
  const sanitizedDescription = sanitizeHtml(description);

  const parser = new DOMParser();
  const document = parser.parseFromString(sanitizedDescription, "text/html");

  const sections: DescriptionSection[] = [];
  let intro = "";
  let currentSection: DescriptionSection | null = null;

  Array.from(document.body.childNodes).forEach((node) => {
    if (
      node.nodeType === Node.ELEMENT_NODE &&
      (node as HTMLElement).tagName.toLowerCase() === "h2"
    ) {
      if (currentSection) {
        sections.push(currentSection);
      }

      currentSection = {
        title: node.textContent?.trim() || "Untitled Section",
        content: "",
      };

      return;
    }

    const html = node instanceof HTMLElement ? node.outerHTML : (node.textContent ?? "");

    if (currentSection) {
      currentSection.content += html;
    } else {
      intro += html;
    }
  });

  if (currentSection) {
    sections.push(currentSection);
  }

  return {
    intro,
    sections,
  };
}

export default function ProductDescriptionAccordion({
  description,
  titleColor,
  descriptionColor,
}: ProductDescriptionAccordionProps) {
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({});
  const [isReviewsOpen, setIsReviewsOpen] = useState(false);

  const { intro, sections } = useMemo(() => parseDescription(description), [description]);

  const toggleSection = (index: number) => {
    setOpenSections((current) => ({
      ...current,
      [index]: !current[index],
    }));
  };

  return (
    <section
      className="
        mt-12
        border-t
        border-[#E8ECE8]
        pt-10
        sm:mt-16
        sm:pt-12
      "
    >
      <div className="max-w-4xl">
        {/* INTRO CONTENT */}
        {intro.trim() && (
          <div
            className="
              pb-5
              text-sm
              leading-7
              text-[#64766A]
              sm:text-[15px]
              sm:leading-8
              [&_img]:mx-auto
              [&_img]:max-h-[500px]
              [&_img]:max-w-full
              [&_img]:rounded-xl
            "
            style={{
              color: descriptionColor ?? undefined,
            }}
            dangerouslySetInnerHTML={{
              __html: sanitizeHtml(intro),
            }}
          />
        )}

        {/* H2 ACCORDION SECTIONS */}
        {sections.length > 0 && (
          <div>
            {sections.map((section, index) => {
              const isOpen = Boolean(openSections[index]);

              return (
                <div key={`${section.title}-${index}`} className="border-b border-[#E8ECE8]">
                  <button
                    type="button"
                    onClick={() => toggleSection(index)}
                    className="
                      flex
                      w-full
                      items-center
                      justify-between
                      gap-4
                      py-4
                      text-left
                    "
                    aria-expanded={isOpen}
                  >
                    <span
                      className="
                        text-sm
                        font-semibold
                        text-[var(--color-text)]
                        sm:text-[15px]
                      "
                      style={{
                        color: titleColor ?? undefined,
                      }}
                    >
                      {section.title}
                    </span>

                    {isOpen ? (
                      <Minus
                        size={18}
                        strokeWidth={1.8}
                        className="shrink-0 text-[var(--color-primary)]"
                      />
                    ) : (
                      <Plus
                        size={18}
                        strokeWidth={1.8}
                        className="shrink-0 text-[var(--color-primary)]"
                      />
                    )}
                  </button>

                  {isOpen && section.content.trim() && (
                    <div
                      className="
                        pb-5
                        text-sm
                        leading-7
                        text-[#64766A]
                        sm:text-[15px]
                        sm:leading-8
                        [&_img]:mx-auto
                        [&_img]:max-h-[500px]
                        [&_img]:max-w-full
                        [&_img]:rounded-xl
                      "
                      style={{
                        color: descriptionColor ?? undefined,
                      }}
                      dangerouslySetInnerHTML={{
                        __html: sanitizeHtml(section.content),
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* REVIEWS */}
        <div className="border-b border-[#E8ECE8]">
          <button
            type="button"
            onClick={() => setIsReviewsOpen((current) => !current)}
            className="
              flex
              w-full
              items-center
              justify-between
              gap-4
              py-4
              text-left
            "
            aria-expanded={isReviewsOpen}
          >
            <span
              className="
                font-['Plus_Jakarta_Sans']
                text-base
                font-semibold
                text-[var(--color-text)]
                sm:text-lg
              "
              style={{
                color: titleColor ?? undefined,
              }}
            >
              Reviews
            </span>

            {isReviewsOpen ? (
              <Minus size={20} strokeWidth={1.8} className="shrink-0 text-[var(--color-primary)]" />
            ) : (
              <Plus size={20} strokeWidth={1.8} className="shrink-0 text-[var(--color-primary)]" />
            )}
          </button>

          {isReviewsOpen && (
            <div
              className="
                pb-5
                text-sm
                leading-7
                text-[#64766A]
                sm:text-[15px]
                sm:leading-8
              "
              style={{
                color: descriptionColor ?? undefined,
              }}
            >
              <p>Reviews will be available soon.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
