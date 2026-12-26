"use client";

import {createContext, useContext, type ReactNode} from "react";
import type {ContentPackageRow} from "@/components/review/ContentPackagesSection";
import type {
  ClipCandidate,
  ExplainerJob,
  GenerationJob,
  MediaProfile,
  PathAJob,
  PublishAttempt,
  PublishTarget,
  ScheduledPost,
  WatchChannel,
} from "@/lib/media-api";

export type StudioActionUiState = {status: "running" | "done" | "failed"; message: string};

export type StudioDataValue = {
  profileId: string;
  profiles: MediaProfile[];
  clips: ClipCandidate[];
  contentPackages: ContentPackageRow[];
  jobs: GenerationJob[];
  explainerJobs: ExplainerJob[];
  pathAJobs: PathAJob[];
  schedule: ScheduledPost[];
  targets: PublishTarget[];
  watchChannels: WatchChannel[];
  publishAttempts: PublishAttempt[];
  actionStates: Record<string, StudioActionUiState>;
  busy: boolean;
  initialLoaded: boolean;
  refreshAll: () => Promise<void> | void;
};

const StudioDataContext = createContext<StudioDataValue | null>(null);

export function StudioDataProvider({value, children}: {value: StudioDataValue; children: ReactNode}) {
  return <StudioDataContext.Provider value={value}>{children}</StudioDataContext.Provider>;
}

export function useStudioData(): StudioDataValue {
  const ctx = useContext(StudioDataContext);
  if (!ctx) {
    throw new Error("useStudioData must be used within StudioDataProvider");
  }
  return ctx;
}

/** Optional access when a leaf may render outside the studio shell. */
export function useStudioDataOptional(): StudioDataValue | null {
  return useContext(StudioDataContext);
}
