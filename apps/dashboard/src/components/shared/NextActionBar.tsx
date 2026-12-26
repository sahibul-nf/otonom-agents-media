"use client";

import {Wand2} from "lucide-react";
import type {NextAction, Section} from "@/lib/studio-flow";

function toneLabel(tone: NextAction["tone"]) {
  switch (tone) {
    case "warning":
      return "Needs attention";
    case "ready":
      return "Ready";
    case "primary":
      return "Next";
    default: {
      const _exhaustive: never = tone;
      return _exhaustive;
    }
  }
}

function toneClass(tone: NextAction["tone"]) {
  switch (tone) {
    case "warning":
      return "text-warning";
    case "ready":
      return "text-teal";
    case "primary":
      return "text-cyan";
    default: {
      const _exhaustive: never = tone;
      return _exhaustive;
    }
  }
}

export function NextActionBar({
  nextAction,
  onSection,
  variant = "compact",
}: {
  nextAction: NextAction;
  onSection: (section: Section) => void;
  variant?: "sidebar" | "compact";
}) {
  if (variant === "sidebar") {
    return (
      <div className="px-1">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">Next action</span>
          <span className={`text-[10px] font-semibold ${toneClass(nextAction.tone)}`}>{toneLabel(nextAction.tone)}</span>
        </div>
        <button
          type="button"
          onClick={() => onSection(nextAction.section)}
          className="w-full rounded-xl border border-border px-3 py-2.5 text-left transition hover:border-cyan/30 hover:bg-surface-raised"
        >
          <span className="block text-sm font-semibold text-cyan">{nextAction.label}</span>
          <span className="mt-0.5 block text-xs leading-5 text-text-secondary">{nextAction.detail}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">
          Next action · <span className={toneClass(nextAction.tone)}>{toneLabel(nextAction.tone)}</span>
        </p>
        <p className="mt-1 truncate text-sm font-semibold text-text-primary">{nextAction.label}</p>
        <p className="mt-0.5 line-clamp-1 text-xs text-text-secondary">{nextAction.detail}</p>
      </div>
      <button
        type="button"
        onClick={() => onSection(nextAction.section)}
        className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-cyan px-4 text-xs font-bold uppercase tracking-wider text-ink"
      >
        <Wand2 className="h-3.5 w-3.5" />
        Go
      </button>
    </div>
  );
}
