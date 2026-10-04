"use client";

import { Search, X } from "lucide-react";
import type { FormEvent } from "react";

interface NavbarSearchProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  mobile?: boolean;
}

export default function NavbarSearch({
  value,
  onChange,
  onSubmit,
  mobile = false,
}: NavbarSearchProps) {
  return (
    <form
      onSubmit={onSubmit}
      className={mobile ? "flex w-full items-center" : "flex min-w-0 flex-1 items-center"}
    >
      <div
        className={`
          flex
          w-full
          items-center
          rounded-full
          border
          transition
          focus-within:ring-2
          ${mobile ? "px-3" : "px-4"}
        `}
        style={{
          borderColor: "var(--navbar-border)",
          backgroundColor: "#FFFFFF",
        }}
      >
        <Search
          size={mobile ? 18 : 20}
          strokeWidth={1.8}
          className="shrink-0"
          style={{
            color: "var(--navbar-text)",
          }}
        />

        <input
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Search products, brands..."
          aria-label="Search products and brands"
          className={`
            min-w-0
            flex-1
            border-0
            bg-transparent
            outline-none
            placeholder:text-stone-400
            ${mobile ? "h-9 px-2.5 text-[13px]" : "h-10 px-3 text-sm"}
          `}
        />

        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear search"
            className="
              flex
              h-7
              w-7
              shrink-0
              items-center
              justify-center
              rounded-full
              transition
            "
            style={{
              color: "var(--navbar-text)",
            }}
            onMouseEnter={(event) => {
              event.currentTarget.style.backgroundColor = "var(--navbar-hover)";
              event.currentTarget.style.color = "var(--navbar-active)";
            }}
            onMouseLeave={(event) => {
              event.currentTarget.style.backgroundColor = "transparent";
              event.currentTarget.style.color = "var(--navbar-text)";
            }}
          >
            <X size={15} />
          </button>
        )}
      </div>
    </form>
  );
}
