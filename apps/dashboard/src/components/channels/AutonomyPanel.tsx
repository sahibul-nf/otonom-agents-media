"use client";

import {CheckCircle2, Loader2} from "lucide-react";
import {useEffect, useState} from "react";
import type {AutonomySettings} from "@/lib/media-api";
import {demoLock} from "@/lib/demo-mode";

type ActionUiState = {status: "running" | "done" | "failed"; message: string};
type AutonomyModeId = "off" | "assisted" | "full";

const AUTONOMY_MODES: Array<{id: AutonomyModeId; label: string; summary: string; detail: string}> = [
  {
    id: "off",
    label: "Off",
    summary: "Manual only",
    detail: "You schedule every approved clip yourself.",
  },
  {
    id: "assisted",
    label: "Assisted",
    summary: "Confirm first",
    detail: "Waits for a review window, then can auto-queue.",
  },
  {
    id: "full",
    label: "Full auto",
    summary: "Hands-off",
    detail: "Approved clips can schedule without waiting on you.",
  },
];

function autonomyModeMeta(mode?: string | null) {
  const id = (mode || "off") as AutonomyModeId;
  return AUTONOMY_MODES.find((item) => item.id === id) || AUTONOMY_MODES[0];
}

/** Publishing autonomy controls — lives under Channels, not Brand look. */
export function AutonomyPanel({
  autonomy,
  actionStates,
  onAutonomyMode,
  onAutonomySettingsChange,
}: {
  autonomy: AutonomySettings | null;
  actionStates: Record<string, ActionUiState>;
  onAutonomyMode: (mode: string) => void;
  onAutonomySettingsChange: (patch: Partial<AutonomySettings>) => void;
}) {
  const autonomyBusy = Object.entries(actionStates).find(([key, state]) => key.startsWith("autonomy:") && state.status === "running")?.[1];
  const currentAutonomy = autonomyModeMeta(autonomy?.autonomy_mode);
  const graceHours = autonomy?.review_grace_hours || 12;
  const minScore = autonomy?.overall_threshold ?? 80;
  const [draftMinScore, setDraftMinScore] = useState(minScore);
  const [draftGraceHours, setDraftGraceHours] = useState(graceHours);

  useEffect(() => {
    setDraftMinScore(minScore);
  }, [minScore]);
  useEffect(() => {
    setDraftGraceHours(graceHours);
  }, [graceHours]);

  return (
    <div className="border-t border-border pt-5">
      <p className="text-sm font-semibold text-text-primary">Publishing autonomy</p>
      <p className="mt-1 text-xs leading-relaxed text-text-secondary">
        Choose how automation schedules approved clips. Assisted waits {graceHours}h for confirmation before queueing.
        Separate from brand look.
      </p>
      <div className="mt-3 grid grid-cols-3 gap-1 rounded-2xl border border-border bg-surface-panel p-1">
        {AUTONOMY_MODES.map((mode) => {
          const active = (autonomy?.autonomy_mode || "off") === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              disabled={Boolean(autonomyBusy)}
              onClick={() => onAutonomyMode(mode.id)}
              title={mode.detail}
              className={`relative rounded-xl px-2 py-2.5 text-center transition ${
                active ? "bg-cyan text-ink" : "text-text-tertiary hover:text-text-primary"
              }`} {...demoLock}
            >
              {actionStates[`autonomy:${mode.id}`]?.status === "running" ? (
                <span className="absolute inset-0 grid place-items-center rounded-xl bg-cyan">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-ink" />
                </span>
              ) : null}
              <span className="block text-[11px] font-bold">{mode.label}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-text-secondary">
        {currentAutonomy.label} · {currentAutonomy.summary}. {currentAutonomy.detail}
      </p>
      <div className="mt-4 grid gap-4">
        <label className="grid gap-2">
          <span className="flex items-center justify-between text-[11px] font-semibold text-text-secondary">
            Minimum score
            <span className="tabular-nums text-cyan">{draftMinScore}</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={draftMinScore}
            disabled={Boolean(autonomyBusy)}
            onChange={(event) => setDraftMinScore(Number(event.target.value))}
            onMouseUp={(event) => onAutonomySettingsChange({overall_threshold: Number((event.target as HTMLInputElement).value)})}
            onTouchEnd={(event) => onAutonomySettingsChange({overall_threshold: Number((event.target as HTMLInputElement).value)})}
            className="w-full accent-cyan"
          />
        </label>
        <label className="grid gap-2">
          <span className="text-[11px] font-semibold text-text-secondary">Grace period (hours)</span>
          <input
            type="number"
            min={1}
            max={168}
            value={draftGraceHours}
            disabled={Boolean(autonomyBusy) || (autonomy?.autonomy_mode || "off") === "off"}
            onChange={(event) => setDraftGraceHours(Number(event.target.value))}
            onBlur={() => onAutonomySettingsChange({review_grace_hours: draftGraceHours})}
            className="h-10 rounded-2xl border border-border bg-canvas-deep px-3 text-sm text-text-primary outline-none focus:border-cyan/40"
          />
        </label>
      </div>
      <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-text-tertiary">
        <CheckCircle2 className="h-3.5 w-3.5 text-cyan/70" />
        Shipping still requires Review approve when autonomy is Off.
      </p>
    </div>
  );
}
