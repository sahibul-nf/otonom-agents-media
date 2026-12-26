"use client";

import {AlertTriangle, Inbox, Loader2} from "lucide-react";
import type {ReactNode} from "react";

/**
 * Surface rules (anti card-in-card / AI-slop):
 * - Page/section: flat on canvas — no outer bordered card wrapping the whole section.
 * - Interactive unit: one border/radius only if removing it hurts click/select understanding.
 * - Form fields: input border only — do not wrap each field in a second panel.
 * - Grouping: heading + gap / hairline / unboxed `<details>`.
 * - Litmus: parent with border + rounded + fill → children must not repeat that trio
 *   unless independently selectable.
 *
 * Prefer `text-text-*`, `border-border`, `bg-surface*`, `bg-canvas-deep`, `text-cyan` / `bg-cyan text-ink`.
 * Avoid product `violet-*` and ad-hoc `bg-black/*` / `text-zinc-*` in new code — use `@/components/shared/studioUi`.
 */

export type ActionUiState = {status: "running" | "done" | "failed"; message: string};

export function InlineActionStatus({state}: {state?: ActionUiState}) {
  if (!state) return null;
  const tone =
    state.status === "failed"
      ? "border-danger/30 bg-danger/10 text-danger"
      : state.status === "done"
        ? "border-teal/30 bg-teal/10 text-teal"
        : "border-cyan/30 bg-cyan/10 text-cyan";
  return (
    <div className={`rounded-2xl border px-3 py-2 text-xs font-medium ${tone}`}>
      <div className="flex items-center gap-2">
        {state.status === "running" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
        <span>{state.message}</span>
      </div>
      {state.status === "running" ? (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-panel">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-cyan" />
        </div>
      ) : null}
    </div>
  );
}

export function SettingTile({label, value}: {label: string; value: string | number}) {
  return (
    <div className="border-b border-border py-3 last:border-b-0">
      <p className="text-xs text-text-tertiary">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold text-text-primary">{value}</p>
    </div>
  );
}

export function EmptyState({
  title = "Nothing here yet",
  text,
  actionLabel,
  onAction,
  tone = "idle",
}: {
  title?: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: "idle" | "warning";
}) {
  const Icon = tone === "warning" ? AlertTriangle : Inbox;
  return (
    <div className="grid min-h-[120px] place-items-center border border-dashed border-border px-4 py-8 text-center">
      <div>
        <Icon className={`mx-auto mb-3 h-6 w-6 ${tone === "warning" ? "text-warning" : "text-text-tertiary"}`} aria-hidden />
        <p className="text-sm font-semibold text-text-primary">{title}</p>
        <p className="mt-1 max-w-sm text-sm leading-6 text-text-secondary">{text}</p>
        {actionLabel && onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="mt-4 rounded-full border border-cyan/30 bg-cyan/10 px-4 py-2 text-xs font-semibold text-cyan"
          >
            {actionLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function LoadingState({text = "Loading…"}: {text?: string}) {
  return (
    <div role="status" aria-live="polite" className="grid min-h-[120px] place-items-center px-4 py-8 text-center">
      <div className="w-full max-w-xs">
        <Loader2 className="mx-auto mb-3 h-5 w-5 animate-spin text-cyan" />
        <p className="text-sm font-medium text-text-secondary">{text}</p>
        <div className="mt-4 grid gap-2" aria-hidden>
          <div className="h-2 animate-pulse rounded-full bg-surface-panel" />
          <div className="h-2 w-2/3 animate-pulse rounded-full bg-surface-panel" />
        </div>
      </div>
    </div>
  );
}

export function workspaceEmptyOrLoading(
  initialLoaded: boolean,
  title: string,
  text: string,
  loadingText = "Syncing your workspace…",
): ReactNode {
  return initialLoaded ? <EmptyState tone="idle" title={title} text={text} /> : <LoadingState text={loadingText} />;
}

const recoveryClass =
  "inline-flex min-h-[32px] items-center rounded-full border border-danger/30 bg-danger/10 px-3 text-[11px] font-bold text-danger transition hover:bg-danger/20 disabled:cursor-not-allowed disabled:opacity-50";

export function RecoveryAction({label, href, onClick, disabled}: {label: string; href?: string; onClick?: () => void; disabled?: boolean}) {
  if (href) {
    return (
      <a href={href} className={recoveryClass}>
        {label}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={recoveryClass}>
      {label}
    </button>
  );
}
