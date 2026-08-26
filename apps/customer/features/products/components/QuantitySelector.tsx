"use client";

interface QuantitySelectorProps {
  quantity: number;
  maxQuantity: number;
  disabled?: boolean;
  onIncrease: () => void;
  onDecrease: () => void;
}

export default function QuantitySelector({
  quantity,
  maxQuantity,
  disabled = false,
  onIncrease,
  onDecrease,
}: QuantitySelectorProps) {
  return (
    <div className="flex items-center gap-4">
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
          disabled={disabled || quantity >= maxQuantity}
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

      <span className="text-xs text-[#7A8A80]">{maxQuantity} in stock</span>
    </div>
  );
}
