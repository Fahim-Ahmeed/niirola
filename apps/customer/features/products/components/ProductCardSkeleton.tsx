export default function ProductCardSkeleton() {
  return (
    <article
      className="
        w-full
        overflow-hidden
        rounded-2xl
        border
        border-[#E8ECE8]
        bg-white
      "
      aria-hidden="true"
    >
      {/* ==========================================
          PRODUCT IMAGE
          ========================================== */}

      <div
        className="
          aspect-square
          w-full
          animate-pulse
          rounded-2xl
          bg-[#F1F4F2]
        "
      />

      {/* ==========================================
          PRODUCT INFO
          ========================================== */}

      <div
        className="
          flex
          flex-col
          items-center
          px-2.5
          pb-3.5
          pt-3
          sm:px-3
          sm:pb-4
          sm:pt-4
        "
      >
        {/* ========================================
            BRAND
            ======================================== */}

        <div
          className="
            mb-1
            h-2.5
            w-16
            animate-pulse
            rounded
            bg-[#E6EBE7]
            sm:h-3
            sm:w-20
          "
        />

        {/* ========================================
            PRODUCT NAME
            Matches:
            min-h-[36px] mobile
            min-h-[40px] desktop
            ======================================== */}

        <div
          className="
            flex
            min-h-[36px]
            w-full
            flex-col
            items-center
            justify-center
            gap-1.5
            sm:min-h-[40px]
            sm:gap-2
          "
        >
          <div
            className="
              h-3.5
              w-[82%]
              animate-pulse
              rounded
              bg-[#E6EBE7]
              sm:h-4
              sm:w-[78%]
            "
          />

          <div
            className="
              h-3.5
              w-[62%]
              animate-pulse
              rounded
              bg-[#E6EBE7]
              sm:h-4
              sm:w-[58%]
            "
          />
        </div>

        {/* ========================================
            RATING
            ======================================== */}

        <div
          className="
            mt-1.5
            h-3
            w-20
            animate-pulse
            rounded
            bg-[#E6EBE7]
            sm:mt-2
          "
        />

        {/* ========================================
            PRICE
            ======================================== */}

        <div
          className="
            mt-1.5
            h-4
            w-24
            animate-pulse
            rounded
            bg-[#E6EBE7]
            sm:mt-2
          "
        />

        {/* ========================================
            PRODUCT ATTRIBUTES
            ======================================== */}

        <div
          className="
            mt-1.5
            h-3
            w-14
            animate-pulse
            rounded
            bg-[#E6EBE7]
            sm:mt-2
          "
        />

        {/* ========================================
            CART ACTION
            ======================================== */}

        <div
          className="
            mt-3
            min-h-10
            w-full
            animate-pulse
            rounded-xl
            bg-[#E6EBE7]
            sm:mt-4
            sm:min-h-11
          "
        />
      </div>
    </article>
  );
}
