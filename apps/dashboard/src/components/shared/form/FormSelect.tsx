"use client";

import {ChevronDown} from "lucide-react";
import {studioLabel, studioSelect} from "@/components/shared/studioUi";

export type FormSelectOption = {value: string; label: string; disabled?: boolean};
export type FormSelectOptionInput = string | FormSelectOption;

function normalizeOptions(options: readonly FormSelectOptionInput[]): FormSelectOption[] {
  return options.map((option) =>
    typeof option === "string" ? {value: option, label: option, disabled: false} : option,
  );
}

/** Flat labeled select — input border only, no outer panel tile. Uses design tokens. */
export function FormSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly FormSelectOptionInput[];
  onChange: (value: string) => void;
}) {
  const items = normalizeOptions(options);
  return (
    <label className={`grid gap-1.5 ${studioLabel}`}>
      {label}
      <div className="relative flex items-center">
        <select value={value} onChange={(e) => onChange(e.target.value)} className={studioSelect}>
          {items.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled} className="bg-surface text-text-primary">
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-text-tertiary" aria-hidden />
      </div>
    </label>
  );
}
