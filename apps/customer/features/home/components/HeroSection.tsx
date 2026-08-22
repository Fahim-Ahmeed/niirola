import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="px-4 pt-4">
      <div className="relative mx-auto aspect-square min-h-[420px] max-w-7xl overflow-hidden rounded-3xl bg-[#F7F8F5]">
        {/* Background */}
        <div className="absolute inset-0 bg-[#F7F8F5]" />

        {/* Future Hero Image */}
        {/* <Image
          src="..."
          alt="Niirola beauty collection"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 1280px"
          className="object-cover"
        /> */}

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/5" />

        {/* Content */}
        <div className="relative z-10 flex min-h-[420px] items-center px-6 py-12 sm:px-10 lg:px-16">
          <div className="max-w-xl">
            {/* Eyebrow */}
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-[#2F6B4F]">
              Beauty & Skincare
            </p>

            {/* Heading */}
            <h1 className="mt-3 text-3xl font-semibold leading-tight text-[#1F2923] sm:text-4xl lg:text-5xl">
              Your everyday beauty,
              <br />
              beautifully curated.
            </h1>

            {/* Description */}
            <p className="mt-4 max-w-md text-sm leading-6 text-[#4A5B50] sm:text-base">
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
                bg-[#2F6B4F]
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
      </div>
    </section>
  );
}
