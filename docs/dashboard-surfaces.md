# Dashboard surface rules

Anti card-in-card / AI-slop checklist for `apps/dashboard`.

| Role | Allowed chrome |
|------|----------------|
| **Page / section** | Flat on canvas; spacing + typography only — no outer bordered card wrapping the whole section |
| **Interactive unit** | One border/radius **only if** removing it hurts click/select understanding (clip card, platform connect, template pick) |
| **Form fields** | Input border only — do not wrap each field in a second panel |
| **Grouping** | Heading + gap / hairline divider / unboxed `<details>` |
| **Hero / Home** | One primary CTA; metrics as text rows — not a card grid |

**Litmus:** if a parent already has `border` + `rounded-*` + fill, children must not repeat that trio unless they are independently selectable items.

## Design tokens (canonical)

Defined in [`globals.css`](../apps/dashboard/src/app/globals.css) → Tailwind aliases in [`tailwind.config.ts`](../apps/dashboard/tailwind.config.ts).

| Role | Tailwind | Avoid in new code |
|------|----------|-------------------|
| Page bg | `bg-canvas` / `bg-canvas-deep` | `bg-black/*`, hard hex |
| Raised / panel | `bg-surface`, `bg-surface-panel`, `bg-surface-raised` | Nested `bg-black/20` inside surface |
| Border | `border-border`, `border-border-strong` | Random `border-white/[0.0x]` |
| Text | `text-text-primary/secondary/tertiary` | `text-zinc-*`, `text-white` |
| Accent CTA | `bg-cyan text-ink`, `text-cyan` | Product `violet-*` / `purple-*` |
| Success alt | `text-teal`, `bg-teal/*` | — |
| Danger / warning | `text-danger`, `text-warning` | Raw `amber-*` / `rose-*` for status |
| Radius | `rounded-2xl` (controls), `rounded-3xl` / `rounded-card` (interactive), sections flat | Mix of `rounded-[18–32px]` |

Shared class fragments: [`studioUi.ts`](../apps/dashboard/src/components/shared/studioUi.ts).  
Form atoms: [`components/shared/form/`](../apps/dashboard/src/components/shared/form/).  
JSDoc: [`StudioPrimitives.tsx`](../apps/dashboard/src/components/shared/StudioPrimitives.tsx).

Platform brand marks (Instagram pink, etc.) may keep platform colors; shell chrome must still use tokens.
