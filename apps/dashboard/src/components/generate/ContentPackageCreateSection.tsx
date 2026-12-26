"use client";

import {Package, Sparkles} from "lucide-react";
import {useState} from "react";
import {ChipToggle, FormSelect, PrimaryButton} from "@/components/shared/form";
import {studioControl, studioLabel} from "@/components/shared/studioUi";
import {humanizePackageStatus} from "@/lib/package-status";

type ActionUiState = {status: "running" | "done" | "failed"; message: string};

const FORMATS = [
  {value: "text_only", label: "Text only"},
  {value: "still", label: "Still image"},
  {value: "carousel", label: "Carousel (3–5 slides)"},
  {value: "short", label: "Short video"},
  {value: "long_form", label: "Long-form video"},
  {value: "clip", label: "Clip (from parent)"},
] as const;

const SOURCE_KINDS = [
  {value: "youtube", label: "YouTube URL"},
  {value: "chat", label: "Chat paste"},
  {value: "topic", label: "Topic / brief"},
] as const;

const BRAND_PRESETS = [
  {value: "blank", label: "Blank"},
  {value: "techtalk", label: "TechTalk"},
  {value: "personal", label: "Personal"},
] as const;

const JOBS = [
  {value: "inform", label: "Inform"},
  {value: "teach", label: "Teach"},
  {value: "save_for_later", label: "Save for later"},
] as const;

const LLM_PROVIDERS = [
  {value: "auto", label: "Auto (routing policy)"},
  {value: "none", label: "none"},
  {value: "deepseek", label: "deepseek"},
  {value: "openai", label: "openai"},
  {value: "groq", label: "groq"},
  {value: "agent", label: "agent"},
] as const;

export type ContentPackageCreateResult = {
  id: string;
  format: string;
  status: string;
  caption?: string;
  qa?: {passed?: boolean; errors?: string[]};
  meta?: {batch_id?: string; batch_formats?: string[]};
};

export type ContentPackageCreateBatchResult = {
  batch_id?: string;
  packages: ContentPackageCreateResult[];
  errors?: {format: string; error: string}[];
};

export type ContentPackageCreatePayload = {
  profile_id: string;
  formats: string[];
  source_kind: string;
  source_ref: string;
  topic: string;
  brand_preset: string;
  job: string;
  llm_provider: string;
  parent_package_id: string;
};

export type ContentPackageCreateSectionProps = {
  profileId: string;
  actionState?: ActionUiState;
  onCreate: (payload: ContentPackageCreatePayload) => Promise<ContentPackageCreateBatchResult>;
  onCreated: (batch: ContentPackageCreateBatchResult) => void;
  onOpenReview?: () => void;
  onOpenPublish?: () => void;
};

export function ContentPackageCreateSection({
  profileId,
  actionState,
  onCreate,
  onCreated,
  onOpenReview,
  onOpenPublish,
}: ContentPackageCreateSectionProps) {
  const [selectedFormats, setSelectedFormats] = useState<string[]>(["text_only"]);
  const [sourceKind, setSourceKind] = useState("youtube");
  const [sourceRef, setSourceRef] = useState("");
  const [topic, setTopic] = useState("");
  const [brandPreset, setBrandPreset] = useState("blank");
  const [job, setJob] = useState("inform");
  const [llmProvider, setLlmProvider] = useState("auto");
  const [parentPackageId, setParentPackageId] = useState("");
  const [lastBatch, setLastBatch] = useState<ContentPackageCreateBatchResult | null>(null);
  const [error, setError] = useState("");

  const busy = actionState?.status === "running";
  const sourceLabel =
    sourceKind === "youtube" ? "YouTube URL" : sourceKind === "chat" ? "Chat transcript" : "Topic text";
  const hasParent = Boolean(parentPackageId.trim());

  function toggleFormat(value: string) {
    if (value === "clip" && !hasParent) return;
    setSelectedFormats((current) => {
      if (current.includes(value)) {
        const next = current.filter((f) => f !== value);
        return next.length ? next : ["text_only"];
      }
      return [...current, value];
    });
  }

  async function handleSubmit() {
    setError("");
    setLastBatch(null);
    const ref = sourceRef.trim();
    const topicText = topic.trim();
    const formats = [...selectedFormats];
    const needsSource = formats.some((f) => f !== "clip");
    if (needsSource && !ref && !topicText) {
      setError("Source URL, chat text, or topic is required.");
      return;
    }
    if (formats.includes("clip") && !hasParent) {
      setError("Clip format requires a parent package id.");
      return;
    }
    try {
      const created = await onCreate({
        profile_id: profileId,
        formats,
        source_kind: sourceKind,
        source_ref: ref,
        topic: topicText,
        brand_preset: brandPreset,
        job,
        llm_provider: llmProvider,
        parent_package_id: parentPackageId.trim(),
      });
      setLastBatch(created);
      onCreated(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed");
    }
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
        <Package className="h-4 w-4 text-cyan" aria-hidden />
        Content package
        <span className="text-xs font-medium text-text-tertiary">text · still · carousel · video</span>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-text-secondary">
        Pick the outcome (text, still, carousel, or video), drop a source, then approve in Review before anything publishes.
        Multiple outputs share one batch.
      </p>

      <div className="mt-5">
        <p className={studioLabel}>Outputs</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {FORMATS.map((opt) => {
            const active = selectedFormats.includes(opt.value);
            const clipLocked = opt.value === "clip" && !hasParent;
            return (
              <ChipToggle
                key={opt.value}
                label={opt.label}
                active={active}
                disabled={clipLocked}
                onClick={() => toggleFormat(opt.value)}
              />
            );
          })}
        </div>
        <p className="mt-1.5 text-[11px] text-text-tertiary">Default: text only. Clip unlocks when parent package id is set.</p>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <FormSelect label="Source" value={sourceKind} options={SOURCE_KINDS} onChange={setSourceKind} />
        <FormSelect label="Brand preset" value={brandPreset} options={BRAND_PRESETS} onChange={setBrandPreset} />
        <FormSelect label="Job" value={job} options={JOBS} onChange={setJob} />
        <FormSelect
          label="Writing model"
          value={llmProvider}
          options={LLM_PROVIDERS.map((p) => ({value: p.value, label: p.label}))}
          onChange={setLlmProvider}
        />
      </div>

      {llmProvider === "auto" ? (
        <p className="mt-3 text-xs text-text-secondary">
          Uses Channels → Writing models <strong className="font-semibold text-cyan">routing policy</strong> (primary, then fallbacks).
        </p>
      ) : null}
      {llmProvider === "agent" ? (
        <p className="mt-3 text-xs text-text-secondary">
          Configure the agent command under Channels → Writing models. The command must read JSON from stdin and print JSON on stdout.
        </p>
      ) : null}

      <label className={`mt-4 block ${studioLabel}`}>
        {sourceLabel}
        <textarea
          value={sourceKind === "topic" ? topic : sourceRef}
          onChange={(e) => (sourceKind === "topic" ? setTopic(e.target.value) : setSourceRef(e.target.value))}
          rows={sourceKind === "chat" ? 6 : 2}
          placeholder={
            sourceKind === "youtube"
              ? "https://youtube.com/watch?v=…"
              : sourceKind === "chat"
                ? "Paste chat transcript…"
                : "One-line topic or brief"
          }
          className={`mt-1.5 ${studioControl}`}
        />
      </label>

      {sourceKind !== "topic" && (
        <label className={`mt-3 block ${studioLabel}`}>
          Topic (optional)
          <input value={topic} onChange={(e) => setTopic(e.target.value)} className={`mt-1.5 ${studioControl}`} />
        </label>
      )}

      <label className={`mt-3 block ${studioLabel}`}>
        Parent package id (for clip)
        <input
          value={parentPackageId}
          onChange={(e) => setParentPackageId(e.target.value)}
          className={`mt-1.5 font-mono ${studioControl}`}
        />
      </label>

      {error ? <p className="mt-3 text-xs text-danger">{error}</p> : null}

      {lastBatch?.packages?.length ? (
        <div className="mt-4 border-t border-teal/25 pt-3 text-xs text-text-secondary">
          {lastBatch.batch_id ? <p className="font-mono text-text-tertiary">Batch {lastBatch.batch_id}</p> : null}
          <ul className="mt-2 space-y-1">
            {lastBatch.packages.map((pkg) => (
              <li key={pkg.id}>
                <span className="font-mono text-teal">{pkg.id}</span> · {pkg.format} · {humanizePackageStatus(pkg.status)}
                {pkg.qa?.passed ? " · QA passed" : ""}
              </li>
            ))}
          </ul>
          {lastBatch.errors?.length ? (
            <p className="mt-2 text-warning">
              Partial errors: {lastBatch.errors.map((e) => `${e.format}: ${e.error}`).join("; ")}
            </p>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-2">
            {onOpenReview ? (
              <button type="button" onClick={onOpenReview} className="text-cyan hover:underline">
                Open Review
              </button>
            ) : null}
            {onOpenPublish && llmProvider === "agent" ? (
              <button type="button" onClick={onOpenPublish} className="text-text-tertiary hover:underline">
                Writing models (Channels)
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <PrimaryButton className="mt-5 w-full sm:w-auto" busy={busy} onClick={() => void handleSubmit()}>
        <Sparkles className="h-4 w-4" aria-hidden />
        Create {selectedFormats.length > 1 ? `${selectedFormats.length} packages` : "package"}
      </PrimaryButton>
    </div>
  );
}
