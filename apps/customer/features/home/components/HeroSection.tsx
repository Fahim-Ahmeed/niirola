import Link from "next/link";
import Image from "next/image";

export default function HeroSection() {
  return (
    <section className="px-4 pt-4">
      <div
        className="
          mx-auto
          grid
          max-w-7xl
          overflow-hidden
          rounded-3xl
          bg-[var(--color-background)]
          lg:grid-cols-2
        "
      >
        {/* =================================================
            CONTENT
        ================================================= */}

        <div
          className="
            flex
            min-h-[420px]
            items-center
            px-6
            py-12
            sm:px-10
            lg:px-16
            lg:py-16
          "
        >
          <div className="max-w-xl">
            {/* Eyebrow */}

            <p
              className="
                text-xs
                font-medium
                uppercase
                tracking-[0.25em]
                text-[var(--color-primary)]
              "
            >
              Beauty & Skincare
            </p>

            {/* Heading */}

            <h1
              className="
                mt-3
                text-3xl
                font-semibold
                leading-tight
                text-[var(--color-text)]
                sm:text-4xl
                lg:text-5xl
              "
            >
              Your everyday beauty,
              <br />
              beautifully curated.
            </h1>

            {/* Description */}

            <p
              className="
                mt-4
                max-w-md
                text-sm
                leading-6
                text-[#4A5B50]
                sm:text-base
              "
            >
              Discover skincare and beauty essentials selected for your everyday routine.
            </p>

            {/* CTA */}

            <Link
              href="/products"
              className="
                mt-6
                inline-flex
                items-center
                justify-center
                rounded-xl
                bg-[var(--color-primary)]
                px-6
                py-3
                text-sm
                font-medium
                text-white
                transition-all
                duration-250
                hover:bg-[#24543E]
                hover:shadow-md
              "
            >
              Shop Now
            </Link>
          </div>
        </div>

        {/* =================================================
            HERO IMAGE
        ================================================= */}

        <div
          className="
            relative
            min-h-[360px]
            overflow-hidden
            sm:min-h-[420px]
            lg:min-h-[560px]
          "
        >
          <Image
            src="https://i.ibb.co.com/C3m7CkFg/Gemini-Generated-Image-jtp90bjtp90bjtp9-1.jpg"
            alt="Niirola beauty collection"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
