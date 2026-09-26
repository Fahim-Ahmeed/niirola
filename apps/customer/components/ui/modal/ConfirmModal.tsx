"use client";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useState } from "react";
import type { ConfirmOptions } from "./confirm.types";
interface ConfirmModalProps extends ConfirmOptions {
  onClose: () => void;
}
export default function ConfirmModal({
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "default",
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const handleConfirm = async () => {
    if (isConfirming) {
      return;
    }
    try {
      setIsConfirming(true);
      await onConfirm();
      onClose();
    } catch (error) {
      console.error("CONFIRM ACTION FAILED:", error);
    } finally {
      setIsConfirming(false);
    }
  };
  const isDanger = variant === "danger";
  return (
    <div className="space-y-5">
      {" "}
      {/* ========================================== ICON ========================================== */}{" "}
      <div
        className={` flex h-12 w-12 items-center justify-center rounded-full ${isDanger ? "bg-[#F6E9E7] text-[#A65F59]" : "bg-[#E8F1EC] text-[var(--color-primary)]"} `}
      >
        {" "}
        <AlertTriangle size={22} strokeWidth={1.8} />{" "}
      </div>{" "}
      {/* ========================================== CONTENT ========================================== */}{" "}
      <div>
        {" "}
        <h3 className="text-base font-semibold text-[var(--color-text)]"> {title} </h3>{" "}
        {description && (
          <p className="mt-2 text-sm leading-6 text-[#6F8075]"> {description} </p>
        )}{" "}
      </div>{" "}
      {/* ========================================== ACTIONS ========================================== */}{" "}
      <div className=" flex flex-col-reverse gap-3 sm:flex-row sm:justify-end ">
        {" "}
        <button
          type="button"
          onClick={onClose}
          disabled={isConfirming}
          className=" rounded-xl border border-[#DDE4DE] bg-white px-5 py-3 text-sm font-medium text-[#4F6057] transition-colors hover:bg-[#F7F9F7] disabled:cursor-not-allowed disabled:opacity-50 "
        >
          {" "}
          {cancelText}{" "}
        </button>{" "}
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isConfirming}
          className={` flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${isDanger ? "bg-[#A65F59] hover:bg-[#8F4F4A]" : "bg-[var(--color-button)] hover:bg-[#24543E]"} `}
        >
          {" "}
          {isConfirming && <Loader2 size={16} className="animate-spin" strokeWidth={2} />}{" "}
          {isConfirming ? "Processing..." : confirmText}{" "}
        </button>{" "}
      </div>{" "}
    </div>
  );
}
