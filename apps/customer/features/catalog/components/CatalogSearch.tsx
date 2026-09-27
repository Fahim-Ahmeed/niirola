"use client";

import { useState } from "react";

interface CatalogSearchProps {
  value: string;
  onSearch: (value: string) => void;
}

export default function CatalogSearch({ value, onSearch }: CatalogSearchProps) {
  const [inputValue, setInputValue] = useState(value);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedValue = inputValue.trim();

    if (trimmedValue === value) {
      return;
    }

    onSearch(trimmedValue);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <label htmlFor="catalog-search" className="sr-only">
        Search products
      </label>

      <input
        id="catalog-search"
        type="search"
        value={inputValue}
        onChange={(event) => setInputValue(event.target.value)}
        placeholder="Search products..."
        className="
          w-full
          rounded-lg
          border
          border-[#DCE4DF]
          bg-white
          px-4
          py-2.5
          text-sm
          text-[var(--color-text)]
          outline-none
          placeholder:text-[#9AA7A0]
          transition
          focus:border-[var(--color-primary)]
          focus:ring-2
          focus:ring-[var(--color-primary)]
          focus:ring-opacity-20
        "
      />
    </form>
  );
}
