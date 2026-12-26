/** Friendly labels for content-package statuses shown in Create/Review. */

const PACKAGE_STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  ready_for_review: "Needs review",
  approved: "Approved",
  published: "Published",
  failed: "Failed",
  rendering: "Rendering",
  queued: "Queued",
};

export function humanizePackageStatus(status?: string): string {
  if (!status) return "Unknown";
  return PACKAGE_STATUS_LABELS[status] || status.replaceAll("_", " ");
}
