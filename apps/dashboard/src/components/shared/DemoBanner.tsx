import {DEMO_MODE} from "@/lib/demo-mode";

export function DemoBanner() {
  if (!DEMO_MODE) return null;
  return (
    <div role="status" className="demo-banner">
      <strong>Demo Mode</strong> (read-only preview, local media engine runs offline). All data is fictional sample data and
      engine actions are disabled.
    </div>
  );
}
