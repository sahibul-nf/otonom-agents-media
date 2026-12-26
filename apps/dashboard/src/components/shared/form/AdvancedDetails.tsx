"use client";

import type {ReactNode} from "react";
import {studioHairline} from "@/components/shared/studioUi";

/** Unboxed progressive disclosure — hairline divider, token text. */
export function AdvancedDetails({
  summary,
  hint,
  children,
  open,
  onToggle,
  className = "",
}: {
  summary: string;
  hint?: string;
  children: ReactNode;
  open?: boolean;
  onToggle?: (open: boolean) => void;
  className?: string;
}) {
  return (
    <details
      className={`mt-6 ${studioHairline} pt-4 ${className}`}
      open={open}
      onToggle={onToggle ? (event) => onToggle(event.currentTarget.open) : undefined}
    >
      <summary className="cursor-pointer list-none text-sm font-semibold text-text-primary">
        {summary}
        {hint ? <span className="ml-2 text-xs font-medium text-text-tertiary">{hint}</span> : null}
      </summary>
      <div className="mt-4 space-y-4">{children}</div>
    </details>
  );
}
