"use client";

import { MessageCircle } from "lucide-react";

import { useStorefrontSettings } from "@/providers/StorefrontSettingsProvider";

function normalizeWhatsAppNumber(phoneNumber: string) {
  return phoneNumber.replace(/\D/g, "");
}

export default function WhatsAppButton() {
  const { whatsapp } = useStorefrontSettings();
  console.log("CUSTOMER STOREFRONT SETTINGS:", {
    whatsapp,
  });
  if (!whatsapp?.isEnabled || !whatsapp.phoneNumber?.trim()) {
    return null;
  }

  const phoneNumber = normalizeWhatsAppNumber(whatsapp.phoneNumber);

  if (!phoneNumber) {
    return null;
  }

  const message = encodeURIComponent(whatsapp.defaultMessage?.trim() || "");

  const whatsappUrl = message
    ? `https://wa.me/${phoneNumber}?text=${message}`
    : `https://wa.me/${phoneNumber}`;

  const positionClass =
    whatsapp.position === "bottom-right" ? "right-5 sm:right-6" : "left-5 sm:left-6";

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={whatsapp.defaultLabel || "Chat with us"}
      title={whatsapp.defaultLabel || "Chat with us"}
      className={`
        fixed
        bottom-5
        ${positionClass}
        z-[60]
        flex
        h-12
        items-center
        gap-2
        rounded-full
        bg-[#25D366]
        px-4
        text-sm
        font-semibold
        text-white
        shadow-lg
        transition-all
        duration-200
        hover:bg-[#1ebe5d]
        hover:shadow-xl
        focus:outline-none
        focus:ring-2
        focus:ring-[#25D366]
        focus:ring-offset-2
        active:scale-95
        sm:bottom-6
      `}
    >
      <MessageCircle size={20} strokeWidth={2.2} aria-hidden="true" />

      <span className="hidden sm:inline">{whatsapp.defaultLabel || "Chat with us"}</span>
    </a>
  );
}
