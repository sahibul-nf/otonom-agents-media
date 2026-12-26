/** Read-only portfolio preview. Set NEXT_PUBLIC_DEMO_MODE=1 at build time. */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "1";

export const DEMO_HINT = "Disabled in Demo Mode: this action needs the local media engine.";

export const DEMO_PROFILE_ID = "demo-studio";

/** Spread last on buttons that need the local media engine. No-op outside Demo Mode. */
export const demoLock: {disabled?: boolean; title?: string; "data-demo-locked"?: boolean} = DEMO_MODE
  ? {disabled: true, title: DEMO_HINT, "data-demo-locked": true}
  : {};
