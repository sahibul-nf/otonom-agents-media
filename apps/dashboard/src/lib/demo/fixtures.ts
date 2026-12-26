// Fictional sample data for Demo Mode. No real accounts, people, links or metrics.
import type {
  AutonomySettings,
  BrandTemplate,
  ClipCandidate,
  CredentialStatus,
  DurationPreset,
  EditorContext,
  EngineHealth,
  ExplainerJob,
  GenerationJob,
  GenreCatalog,
  HyperframesCatalog,
  HyperframesTemplate,
  MediaProfile,
  PathAJob,
  PublishAttempt,
  PublishTarget,
  ScheduledPost,
  StyleProfile,
  WatchChannel,
} from "@/lib/media-api";
import type {ContentPackageRow} from "@/components/review/ContentPackagesSection";
import type {LlmStatusPayload} from "@/components/channels/LlmKeysSection";
import {DEMO_PROFILE_ID as PROFILE} from "@/lib/demo-mode";

const HOUR = 3_600_000;
const fromNow = (hours: number) => new Date(Date.now() + hours * HOUR).toISOString();

// Inline placeholder artwork, so the preview needs no external images.
const thumbnail = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#10343b"/><circle cx="470" cy="90" r="150" fill="#155e6b"/><circle cx="140" cy="330" r="180" fill="#0b252b"/><text x="320" y="192" text-anchor="middle" font-family="sans-serif" font-size="30" fill="#a5f3fc">Sample talk (fictional)</text></svg>',
)}`;

const profiles: MediaProfile[] = [
  {id: PROFILE, name: "Demo Studio", niche: "Productivity (sample)", languages: ["en"], protected: true},
];

function clip(
  id: string,
  status: string,
  score: number,
  title: string,
  subtitle: string,
  reason: string,
  transcript: string,
  startSeconds: number,
  seconds: number,
): ClipCandidate {
  return {
    id,
    profile_id: PROFILE,
    source_id: "demo-source",
    source: {id: "demo-source", title: "Sample talk: Building a calmer workday", channel: "Example Channel", thumbnail_url: thumbnail, groupable: true},
    status,
    title_hook: title,
    hook_subtitle: subtitle,
    viral_reason: reason,
    transcript_span: transcript,
    start_ms: startSeconds * 1000,
    end_ms: (startSeconds + seconds) * 1000,
    post_caption: `${title}. Sample caption written for the demo.`,
    score: {overall_score: score, hook_score: score + 2, pacing_score: score - 4, context_score: score - 1},
    quality_gate: {passed: true, hygiene_gate: "pass"},
    delivery_orientation: "portrait",
    created_at: fromNow(-20),
    updated_at: fromNow(-2),
  };
}

const clips: ClipCandidate[] = [
  clip("demo-clip-1", "rendered", 88, "Your to-do list is lying to you", "Sample clip", "Opens with a clear tension and resolves it within the clip.", "Most lists mix five-minute chores with week-long projects, so everything looks equally urgent.", 94, 41),
  clip("demo-clip-2", "rendered", 83, "Stop starting your day in the inbox", "Sample clip", "One concrete habit a viewer can try tomorrow.", "Spend the first block on the thing only you can move forward, then open messages.", 312, 36),
  clip("demo-clip-3", "approved", 85, "The two-minute shutdown ritual", "Sample clip", "Short, specific and easy to follow.", "Write down where you stopped and what the next step is, then close the laptop.", 655, 33),
  clip("demo-clip-4", "scheduled", 81, "Meetings need an owner, not an audience", "Sample clip", "A memorable framing of a common complaint.", "If nobody can say what decision this meeting makes, it is a broadcast.", 901, 45),
  clip("demo-clip-5", "published", 79, "Make the next step embarrassingly small", "Sample clip", "Practical advice with a simple example.", "Do not write the report. Open the file and write the first heading.", 1188, 29),
];

const targets: PublishTarget[] = ["youtube_shorts", "instagram_reels", "telegram_channel"].map((platform, index) => ({
  id: index + 1,
  profile_id: PROFILE,
  platform,
  account_label: "Demo account",
  mode: "manual",
  require_approval: true,
  ai_disclosure_required: true,
  daily_cap: 2,
  enabled: true,
}));

const credentials: CredentialStatus = {
  platforms: Object.fromEntries(targets.map((target) => [target.platform, {ready: false, required_keys: [], missing_keys: []}])),
  settings: {
    nourbit_daily_content_cap: "2",
    nourbit_default_publish_mode: "manual",
    comment_automation_enabled: "0",
    comment_automation_mode: "off",
  },
};

const hyperframesTemplates: HyperframesTemplate[] = [
  {id: "demo-clean", label: "Clean Captions", category: "Editorial", best_for: "Talks and interviews", tone: "Calm"},
  {id: "demo-bold", label: "Bold Hook", category: "Short-form", best_for: "Strong opening lines", tone: "Energetic"},
  {id: "demo-notes", label: "Margin Notes", category: "Explainer", best_for: "Step-by-step ideas", tone: "Practical"},
].map((item) => ({
  ...item,
  effects: ["captions"],
  caption_style: "Word highlight",
  default_genres: [],
  status: "ready",
  formats: ["short_9_16", "long_16_9"],
}));

const catalog: HyperframesCatalog = {version: "demo", items: [], groups: {}, status_policy: {}};

const brandTemplates: BrandTemplate[] = [{id: "demo-brand", label: "Demo Studio Look", path: "profiles/demo_style.json"}];

const style: StyleProfile = {id: "demo-brand", label: "Demo Studio Look"};

const durationPresets: DurationPreset[] = [
  {id: "auto", label: "Auto", min_ms: 20000, target_ms: 45000, max_ms: 90000, range_label: "20-90s", detail: "Pick by content", intent: "Balanced", best_for: "Most talks"},
  {id: "short", label: "Short", min_ms: 15000, target_ms: 30000, max_ms: 45000, range_label: "15-45s", detail: "One idea", intent: "Punchy", best_for: "Single tips"},
  {id: "medium", label: "Medium", min_ms: 45000, target_ms: 60000, max_ms: 90000, range_label: "45-90s", detail: "Idea with example", intent: "Context", best_for: "Stories"},
];

const genres: GenreCatalog = {
  pack: "general",
  pack_label: "General",
  defaults: ["advice", "story"],
  options: [
    {id: "advice", label: "Advice", description: "Practical takeaways"},
    {id: "story", label: "Story", description: "A short narrative"},
    {id: "insight", label: "Insight", description: "A surprising point"},
  ],
};

const engineHealth: EngineHealth = {hyperframes: {enabled: true, ready: true, reason: "Demo Mode"}};

const autonomy: AutonomySettings = {
  profile_id: PROFILE,
  autonomy_mode: "off",
  review_grace_hours: 12,
  auto_schedule_enabled: 0,
  overall_threshold: 80,
  hook_threshold: 75,
  caption_threshold: 80,
  boundary_threshold: 70,
};

const jobs: GenerationJob[] = [];
const explainerJobs: ExplainerJob[] = [];
const pathAJobs: PathAJob[] = [];
const publishAttempts: PublishAttempt[] = [];

function schedule(): ScheduledPost[] {
  return [
    {
      id: "demo-schedule-1",
      candidate_id: "demo-clip-4",
      profile_id: PROFILE,
      scheduled_at: fromNow(26),
      status: "scheduled",
      publish_mode: "manual",
      platforms: ["youtube_shorts", "telegram_channel"],
      title_hook: clips[3].title_hook,
      viral_reason: clips[3].viral_reason,
      candidate_status: "scheduled",
    },
  ];
}

const watchChannels: WatchChannel[] = [
  {
    id: "demo-watch-1",
    profile_id: PROFILE,
    channel_url: "https://www.youtube.com/@example",
    label: "Example Channel (sample)",
    permission_status: "owned",
    enabled: false,
    poll_interval_minutes: 360,
  },
];

const contentPackages: ContentPackageRow[] = [
  {id: "demo-package-1", profile_id: PROFILE, format: "carousel", job: "teach", status: "draft", title: "Plan tomorrow in two minutes", caption: "A sample carousel outline written for the demo."},
];

const llmStatus: LlmStatusPayload = {profile_id: PROFILE, providers: {}, agent: {ready: false}, connectors: []};

/** Sample response for a media engine GET, or undefined when the demo has none. */
export function demoResponse(path: string, query: URLSearchParams): unknown {
  switch (path) {
    case "review":
      return clips;
    case "targets":
      return targets;
    case "credentials":
      return credentials;
    case "style":
      return style;
    case "brand-templates":
      return brandTemplates;
    case "hyperframes-templates":
      return hyperframesTemplates;
    case "hyperframes-catalog":
      return catalog;
    case "hyperframes-template-preview-status":
      return {template: query.get("template") || "", format: query.get("format") || "", ready: false, renderer_ready: false, unavailable_reason: "Video previews need the local media engine."};
    case "duration-presets":
      return durationPresets;
    case "genres":
      return genres;
    case "engine-health":
      return engineHealth;
    case "generation-jobs":
      return jobs;
    case "schedule":
      return schedule();
    case "autonomy-settings":
      return autonomy;
    case "publish-attempts":
      return publishAttempts;
    case "explainers":
      return {jobs: explainerJobs};
    case "path-a-jobs":
      return {jobs: pathAJobs};
    case "profiles":
      return {profiles};
    case "watch-channels":
      return {channels: watchChannels};
    case "watch-poll":
      return {results: []};
    case "content-packages":
      return {packages: contentPackages};
    case "llm-status":
      return llmStatus;
    case "postiz-integrations":
      return {integrations: []};
    case "resolve-source":
      return {ok: false, error: "Link checks need the local media engine, which is offline in this demo."};
    case "editor-context": {
      const candidateId = query.get("candidate_id") || "";
      if (!clips.some((item) => item.id === candidateId)) return undefined;
      const context: EditorContext = {candidate_id: candidateId, capability: "short", can_edit_scenes: false, can_trim: false, can_rerender: false};
      return context;
    }
    default:
      return undefined;
  }
}
