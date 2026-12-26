"use client";

import {Loader2} from "lucide-react";
import type {ReactNode} from "react";
import {studioPrimaryBtn, studioSecondaryBtn} from "@/components/shared/studioUi";
import {demoLock} from "@/lib/demo-mode";

export function PrimaryButton({
  children,
  busy,
  disabled,
  onClick,
  className = "",
  variant = "primary",
}: {
  children: ReactNode;
  busy?: boolean;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
  variant?: "primary" | "secondary";
}) {
  const toneClass = variant === "secondary" ? studioSecondaryBtn : studioPrimaryBtn;
  return (
    <button
      type="button"
      disabled={disabled || busy}
      onClick={onClick}
      className={`${toneClass} ${className}`} {...demoLock}
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}
