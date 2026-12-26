"use client";

import {Check, Package, Send} from "lucide-react";
import {humanizePackageStatus} from "@/lib/package-status";
import {demoLock} from "@/lib/demo-mode";

export type ContentPackageRow = {
  id: string;
  profile_id?: string;
  format: string;
  job: string;
  status: string;
  caption: string;
  title?: string;
  video_engine?: string | null;
  brand_preset?: string;
  qa?: {passed?: boolean; errors?: string[]};
  source?: {kind?: string; ref?: string};
  meta?: {
    batch_id?: string;
    batch_formats?: string[];
    explainer_job_id?: string;
    explainer_status?: string;
    explainer_error?: string;
    explainer_duration_seconds?: number;
  };
};

type ActionUiState = {status: "running" | "done" | "failed"; message: string};

export type ContentPackagesSectionProps = {
  packages: ContentPackageRow[];
  actionStates: Record<string, ActionUiState>;
  onApprove: (packageId: string) => void;
  onPublish?: (packageId: string) => void;
  onOpenExplainer?: (jobId: string) => void;
  /** When true, show batch/engine ops metadata */
  showOpsMeta?: boolean;
};

function explainerStatusLabel(status: string | undefined): string | null {
  if (!status) return null;
  if (status === "planned") return "Explainer queued";
  if (status === "rendering") return "Explainer rendering…";
  if (status === "rendered") return "Video ready";
  if (status === "failed") return "Explainer failed";
  return `Explainer: ${status}`;
}

export function ContentPackagesSection({
  packages,
  actionStates,
  onApprove,
  onPublish,
  onOpenExplainer,
  showOpsMeta = false,
}: ContentPackagesSectionProps) {
  if (!packages.length) {
    return (
      <div className="py-8 text-center text-sm text-zinc-500">
        No content packages yet. Create posts under Create → Posts.
      </div>
    );
  }

  return (
    <section aria-labelledby="review-packages-lane">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <div id="review-packages-lane" className="flex items-center gap-2 text-sm font-medium text-zinc-200">
          <Package className="h-4 w-4 text-cyan-400" aria-hidden />
          Content packages
          <span className="text-zinc-500">({packages.length})</span>
        </div>
      </div>
      <p className="mb-4 text-xs text-zinc-500">
        Shipping happens here — Channels for account setup.
      </p>
      <ul className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
        {packages.map((pkg) => {
          const approveKey = `package:approve:${pkg.id}`;
          const publishKey = `package:publish:${pkg.id}`;
          const busy = actionStates[approveKey]?.status === "running";
          const publishBusy = actionStates[publishKey]?.status === "running";
          const canApprove = pkg.status === "ready_for_review" || (pkg.status === "draft" && pkg.qa?.passed);
          const videoReady =
            pkg.meta?.explainer_status === "rendered" ||
            (pkg.format !== "short" && pkg.format !== "long_form");
          const canPublishVideo =
            pkg.status === "approved" &&
            (pkg.format === "short" || pkg.format === "long_form" || pkg.format === "clip") &&
            videoReady &&
            onPublish;
          const canPublishImage =
            pkg.status === "approved" && (pkg.format === "still" || pkg.format === "carousel") && pkg.qa?.passed && onPublish;
          const canPublish =
            (pkg.status === "approved" && pkg.format === "text_only" && onPublish) ||
            canPublishVideo ||
            canPublishImage;
          const publishLabel =
            pkg.format === "text_only"
              ? "Publish (Telegram)"
              : pkg.format === "still" || pkg.format === "carousel"
                ? "Publish images (Instagram)"
                : "Publish video (Telegram)";
          const explainerLabel = explainerStatusLabel(pkg.meta?.explainer_status);
          return (
            <li key={pkg.id} className="py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                    <span className="font-mono text-cyan-300">{pkg.format}</span>
                    <span>{pkg.job}</span>
                    <span className="text-zinc-600">·</span>
                    <span className="text-zinc-200">{humanizePackageStatus(pkg.status)}</span>
                    {showOpsMeta && pkg.video_engine ? <span className="text-zinc-500">engine {pkg.video_engine}</span> : null}
                    {pkg.brand_preset && pkg.brand_preset !== "blank" ? (
                      <span className="text-zinc-500">preset {pkg.brand_preset}</span>
                    ) : null}
                    {showOpsMeta && pkg.meta?.batch_id ? (
                      <span className="font-mono text-text-tertiary">batch {pkg.meta.batch_id}</span>
                    ) : null}
                    {explainerLabel ? (
                      <span
                        className={
                          pkg.meta?.explainer_status === "failed"
                            ? "text-red-300"
                            : pkg.meta?.explainer_status === "rendered"
                              ? "text-emerald-300"
                              : "text-amber-200"
                        }
                      >
                        {explainerLabel}
                      </span>
                    ) : null}
                  </div>
                  {pkg.meta?.explainer_job_id ? (
                    <p className="mt-1 font-mono text-xs text-zinc-500">
                      explainer job {pkg.meta.explainer_job_id}
                      {onOpenExplainer ? (
                        <button
                          type="button"
                          className="ml-2 text-cyan-400 hover:text-cyan-300"
                          onClick={() => onOpenExplainer(pkg.meta!.explainer_job_id!)}
                        >
                          Open Long create
                        </button>
                      ) : null}
                    </p>
                  ) : null}
                  {pkg.title ? <p className="mt-2 font-medium text-zinc-100">{pkg.title}</p> : null}
                  <p className="mt-2 line-clamp-4 whitespace-pre-wrap text-sm text-zinc-300">{pkg.caption}</p>
                  {pkg.qa?.errors?.length ? (
                    <p className="mt-2 text-xs text-amber-400/90">QA: {pkg.qa.errors.join("; ")}</p>
                  ) : null}
                  {pkg.source?.ref ? (
                    <p className="mt-2 truncate text-xs text-zinc-600">{pkg.source.kind}: {pkg.source.ref}</p>
                  ) : null}
                </div>
                <div className="flex flex-col gap-2">
                  {canApprove ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onApprove(pkg.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-cyan px-3 py-1.5 text-xs font-medium text-ink hover:opacity-95 disabled:opacity-50" {...demoLock}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden />
                      Approve
                    </button>
                  ) : null}
                  {canPublish ? (
                    <button
                      type="button"
                      disabled={publishBusy}
                      onClick={() => onPublish(pkg.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-text-primary hover:border-cyan/40 hover:text-cyan disabled:opacity-50" {...demoLock}
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden />
                      {publishLabel}
                    </button>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
