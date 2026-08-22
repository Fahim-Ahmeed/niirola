"use client";

interface ProductAttributesProps {
  attributes?: Record<string, string>;
}

export default function ProductAttributes({ attributes }: ProductAttributesProps) {
  if (!attributes || Object.keys(attributes).length === 0) {
    return null;
  }

  return (
    <div className="mt-2 flex items-center justify-center gap-1 text-xs text-[#6F8075]">
      {Object.entries(attributes).map(([key, value], index) => (
        <span key={key} className="flex items-center">
          {index > 0 && <span className="mx-1 text-[#B7C2BA]">•</span>}

          <span>{value}</span>
        </span>
      ))}
    </div>
  );
}
