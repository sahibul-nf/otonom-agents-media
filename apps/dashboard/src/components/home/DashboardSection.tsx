"use client";

import {ArrowUpRight, Zap} from "lucide-react";
import {ClipCandidate, ScheduledPost} from "@/lib/media-api";
import type {NextAction, Section, WorkflowStep} from "@/lib/studio-flow";

function WorkflowRail({steps, onSection}: {steps: WorkflowStep[]; onSection: (section: Section) => void}) {
  return (
    <div>
      <h3 className="text-lg font-semibold tracking-[-0.02em] text-text-primary">
        This week&apos;s <span className="font-editorial italic font-normal text-cyan">loop</span>
      </h3>
      <p className="mt-0.5 text-xs text-zinc-500">Create → Review → Schedule → Channels</p>
      <ol className="mt-4 grid gap-0 border-t border-white/[0.06] sm:grid-cols-2 xl:grid-cols-4">
        {steps.map((step, index) => {
          const isReady = step.status === "ready";
          const isActive = step.status === "active";
          const isBlocked = step.status === "blocked";
          return (
            <li key={step.id} className="border-b border-white/[0.06] xl:border-b-0 xl:border-r xl:last:border-r-0">
              <button
                type="button"
                onClick={() => onSection(step.section)}
                className="group w-full px-3 py-4 text-left transition hover:bg-white/[0.02] sm:px-4"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[10px] font-bold tracking-widest text-zinc-600">0{index + 1}</span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isReady ? "bg-teal" : isActive ? "bg-cyan" : isBlocked ? "bg-danger" : "bg-zinc-700"
                    }`}
                  />
                </div>
                <p className="truncate text-sm font-semibold text-text-primary group-hover:text-cyan">{step.label}</p>
                <p className="mt-0.5 truncate text-[11px] text-zinc-500">{step.detail}</p>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function DashboardSection({
  clips,
  schedule,
  nextAction,
  workflowSteps,
  readyPlatforms,
  targetCount,
  activeJobs,
  onSection,
}: {
  clips: ClipCandidate[];
  schedule: ScheduledPost[];
  nextAction: NextAction;
  workflowSteps: WorkflowStep[];
  readyPlatforms: number;
  targetCount: number;
  activeJobs: number;
  onSection: (section: Section) => void;
}) {
  const approvedCount = clips.filter((clip) => clip.status === "approved").length;
  const reviewCount = clips.filter((clip) => ["draft", "rendered", "held", "pending_auto_schedule"].includes(clip.status)).length;

  const statusSummary = [
    {label: "Review queue", value: reviewCount ? `${reviewCount} clips` : "Clear", section: "review" as Section},
    {label: "Approved", value: approvedCount ? `${approvedCount} ready` : "None yet", section: "review" as Section},
    {label: "Schedule", value: schedule.length ? `${schedule.length} posts` : "Empty", section: "calendar" as Section},
    {label: "Channels", value: `${readyPlatforms}/${targetCount} live`, section: "publish" as Section},
  ];

  const firstWord = nextAction.label.split(" ")[0] || "";
  const restLabel = nextAction.label.slice(firstWord.length).trim();

  return (
    <section className="grid gap-8">
      {/* Status only — Next Action CTA lives in NextActionBar (shell). */}
      <div>
        <div className="flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-cyan" aria-hidden />
          <p className="text-[10px] font-bold uppercase tracking-widest text-cyan">Status</p>
        </div>
        <h3 className="mt-3 text-2xl font-semibold leading-tight tracking-[-0.04em] text-text-primary md:text-3xl">
          {["Review", "Create", "Choose", "Schedule", "Connect", "Check", "Fix", "Retry", "Clips"].includes(firstWord) ? (
            <>
              <span className="font-editorial italic font-normal text-cyan">{firstWord}</span>
              {restLabel ? ` ${restLabel}` : ""}
            </>
          ) : (
            nextAction.label
          )}
        </h3>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">{nextAction.detail}</p>
        <button
          type="button"
          onClick={() => onSection("templates")}
          className="mt-3 text-xs font-medium text-zinc-500 underline-offset-4 transition hover:text-zinc-300 hover:underline"
        >
          Browse templates
        </button>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-white/[0.06] pt-4 sm:grid-cols-4">
          {statusSummary.map((item) => (
            <button key={item.label} type="button" onClick={() => onSection(item.section)} className="text-left hover:opacity-90">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">{item.label}</dt>
              <dd className="mt-1 truncate text-sm font-semibold text-zinc-200">{item.value}</dd>
            </button>
          ))}
        </dl>
      </div>

      <WorkflowRail steps={workflowSteps} onSection={onSection} />

      <div className="grid gap-4 border-t border-white/[0.06] pt-6 sm:grid-cols-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-600">Clips in progress</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-text-primary">
            {activeJobs ? `${activeJobs} running` : clips.length ? `${clips.length} clips total` : "No active runs"}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-zinc-500">
            {activeJobs
              ? "Clips are rendering in the background. Open Review when they land."
              : clips.length
                ? "Clips are ready to approve, fix, or schedule."
                : "Paste a long video on Create when you’re ready for the next batch."}
          </p>
          <button
            type="button"
            onClick={() => onSection("generate")}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-cyan hover:underline"
          >
            Open Create <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-600">Connected accounts</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-text-primary">
            {readyPlatforms}/{targetCount} live
          </p>
          <p className="mt-2 text-xs leading-relaxed text-zinc-500">
            {readyPlatforms === targetCount
              ? "All publish accounts for this workspace are connected."
              : "Connect the remaining accounts so scheduled clips can go live."}
          </p>
          <button
            type="button"
            onClick={() => onSection("publish")}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-cyan hover:underline"
          >
            Manage channels <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </section>
  );
}
