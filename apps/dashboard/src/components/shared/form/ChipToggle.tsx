"use client";

import {studioChipActive, studioChipDisabled, studioChipIdle} from "@/components/shared/studioUi";

/** Selectable chip — cyan accent only (no parallel violet product accent). */
export function ChipToggle({
  label,
  active,
  disabled,
  onClick,
}: {
  label: string;
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={active}
      className={`px-3 py-1.5 text-xs font-semibold transition ${
        active ? studioChipActive : disabled ? studioChipDisabled : studioChipIdle
      }`}
    >
      {label}
    </button>
  );
}
