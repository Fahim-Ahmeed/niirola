"use client";

interface ProductQuantitySelectorProps {
  quantity: number;
  stockQuantity: number;
  disabled?: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
}

export default function ProductQuantitySelector({
  quantity,
  stockQuantity,
  disabled = false,
  onDecrease,
  onIncrease,
}: ProductQuantitySelectorProps) {
  return (
    <div className="mt-7 flex flex-wrap items-center gap-4">
      <span className="text-sm font-medium text-[#334139]">Quantity</span>

      <div
        className="
          flex
          overflow-hidden
          rounded-xl
          border
          border-[#D4DCD6]
          bg-white
        "
      >
        {/* DECREASE */}

        <button
          type="button"
          onClick={onDecrease}
          disabled={disabled || quantity <= 1}
          aria-label="Decrease quantity"
          className="
            flex
            h-11
            w-11
            items-center
            justify-center
            text-lg
            text-[#334139]
            transition-colors
            hover:bg-[#F3F6F4]
            disabled:cursor-not-allowed
            disabled:text-[#B7C1BB]
          "
        >
          −
        </button>

        {/* QUANTITY */}

        <span
          aria-live="polite"
          className="
            flex
            h-11
            w-12
            items-center
            justify-center
            border-x
            border-[#D4DCD6]
            text-sm
            font-semibold
            text-[#334139]
          "
        >
          {quantity}
        </span>

        {/* INCREASE */}

        <button
          type="button"
          onClick={onIncrease}
          disabled={disabled || quantity >= stockQuantity}
          aria-label="Increase quantity"
          className="
            flex
            h-11
            w-11
            items-center
            justify-center
            text-lg
            text-[#334139]
            transition-colors
            hover:bg-[#F3F6F4]
            disabled:cursor-not-allowed
            disabled:text-[#B7C1BB]
          "
        >
          +
        </button>
      </div>

      <span className="text-xs text-[#7A8A80]">{stockQuantity} in stock</span>
    </div>
  );
}
