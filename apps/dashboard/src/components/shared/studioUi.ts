/**
 * Canonical class fragments for studio UI.
 * Prefer these over ad-hoc zinc/white/black/violet so light/dark tokens stay consistent.
 *
 * Tokens: see `globals.css` + `tailwind.config.ts`
 * Surfaces: see `docs/dashboard-surfaces.md`
 */

/** Field label (uppercase micro) */
export const studioLabel = "text-xs font-semibold uppercase tracking-wide text-text-tertiary";

/** Native input / select / textarea chrome */
export const studioControl =
  "w-full rounded-2xl border border-border bg-canvas-deep px-3 py-2.5 text-sm text-text-primary outline-none placeholder:text-text-tertiary focus:border-cyan/40";

/** Select with room for chevron */
export const studioSelect = `${studioControl} cursor-pointer appearance-none pr-9 font-semibold`;

/** Idle chip / segmented option */
export const studioChipIdle =
  "rounded-full border border-border text-text-secondary hover:border-border-strong hover:text-text-primary";

/** Active chip */
export const studioChipActive = "rounded-full border border-cyan/50 bg-cyan/10 text-cyan";

/** Disabled chip */
export const studioChipDisabled =
  "cursor-not-allowed rounded-full border border-border bg-surface-panel text-text-tertiary opacity-60";

/** Primary CTA */
export const studioPrimaryBtn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-cyan px-6 text-xs font-bold uppercase tracking-wider text-ink hover:opacity-95 disabled:opacity-50";

/** Secondary outline button */
export const studioSecondaryBtn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border px-6 text-xs font-bold uppercase tracking-wider text-text-primary hover:border-border-strong hover:bg-surface-raised disabled:opacity-50";

/** Hairline section divider */
export const studioHairline = "border-t border-border";

/** Interactive card (clip / connect) — one surface only */
export const studioInteractiveCard = "rounded-3xl border border-border bg-surface";
