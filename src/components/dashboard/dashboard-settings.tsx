"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

import { useDashboard } from "@/components/dashboard/dashboard-context";
import { clearActivity } from "@/lib/dashboard/activity-log";
import { clearLearningData, useReadingPrefs } from "@/hooks/use-learning-store";

const prefsKey = "prepbench.dashboard.prefs";
const empty = { compact: false };
let cached = empty;
let seen = "\u0000";

function readPrefs() {
  if (typeof window === "undefined") return empty;
  const raw = window.localStorage.getItem(prefsKey) ?? "";
  if (raw === seen) return cached;
  seen = raw;
  try {
    const parsed = JSON.parse(raw) as { compact?: boolean };
    cached = { compact: Boolean(parsed.compact) };
  } catch {
    cached = empty;
  }
  return cached;
}

export function useDashboardPrefs() {
  return useSyncExternalStore(
    (listener) => {
      window.addEventListener("prepbench-dashboard-prefs", listener);
      window.addEventListener("storage", listener);
      return () => {
        window.removeEventListener("prepbench-dashboard-prefs", listener);
        window.removeEventListener("storage", listener);
      };
    },
    readPrefs,
    () => empty,
  );
}

function savePrefs(compact: boolean) {
  const next = { compact };
  const raw = JSON.stringify(next);
  window.localStorage.setItem(prefsKey, raw);
  seen = raw;
  cached = next;
  window.dispatchEvent(new Event("prepbench-dashboard-prefs"));
}

export function DashboardSettings() {
  const { practice, interview, roadmap } = useDashboard();
  const reading = useReadingPrefs();
  const prefs = useDashboardPrefs();
  const { theme, setTheme } = useTheme();

  function clearBookmarks() {
    window.localStorage.setItem("prepbench.bookmarks", "[]");
    window.dispatchEvent(new Event("prepbench-learning"));
    for (const slug of [...practice.bookmarks]) practice.toggleBookmark(slug);
    for (const slug of [...interview.bookmarks]) interview.toggleBookmark(slug);
    for (const slug of [...roadmap.bookmarks]) roadmap.toggleBookmark(slug);
  }

  function clearEverything() {
    clearLearningData();
    practice.clearPracticeData();
    interview.clearInterviewData();
    roadmap.clearRoadmaps();
    clearActivity();
    window.localStorage.removeItem(prefsKey);
    seen = "";
    cached = empty;
    window.dispatchEvent(new Event("prepbench-dashboard-prefs"));
  }

  return (
    <section className="space-y-6 text-sm">
      <p>
        Personal progress is stored in this browser and is not synchronized to another
        device. Clearing it does not delete published lessons or database content.
      </p>
      <div className="space-y-2">
        <h2 className="font-heading text-lg font-semibold">Theme</h2>
        <div className="flex flex-wrap gap-2">
          {(["light", "dark", "system"] as const).map((value) => (
            <button
              key={value}
              type="button"
              className={
                theme === value
                  ? "rounded-full bg-primary px-3 py-1 text-primary-foreground"
                  : "rounded-full border border-border px-3 py-1"
              }
              onClick={() => setTheme(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <h2 className="font-heading text-lg font-semibold">Reading size</h2>
        <div className="flex gap-2">
          {(["sm", "md", "lg"] as const).map((scale) => (
            <button
              key={scale}
              type="button"
              className={
                reading.prefs.fontScale === scale
                  ? "rounded-full bg-primary px-3 py-1 text-primary-foreground"
                  : "rounded-full border border-border px-3 py-1"
              }
              onClick={() => reading.setFontScale(scale)}
            >
              {scale}
            </button>
          ))}
        </div>
      </div>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={prefs.compact}
          onChange={(event) => savePrefs(event.target.checked)}
        />
        Compact overview cards
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-lg border border-border px-3 py-2"
          onClick={downloadProgress}
        >
          Export JSON
        </button>
        <button
          type="button"
          className="rounded-lg border border-border px-3 py-2"
          onClick={() =>
            confirmClear("Clear bookmarks on this browser?", clearBookmarks)
          }
        >
          Clear bookmarks
        </button>
        <button
          type="button"
          className="rounded-lg border border-border px-3 py-2"
          onClick={() =>
            confirmClear("Clear practice history on this browser?", () =>
              practice.clearPracticeData(),
            )
          }
        >
          Clear practice history
        </button>
        <button
          type="button"
          className="rounded-lg border border-border px-3 py-2"
          onClick={() =>
            confirmClear("Clear interview history on this browser?", () =>
              interview.clearInterviewData(),
            )
          }
        >
          Clear interview history
        </button>
        <button
          type="button"
          className="rounded-lg border border-border px-3 py-2"
          onClick={() =>
            confirmClear(
              "Clear all PrepBench progress on this browser?",
              clearEverything,
            )
          }
        >
          Clear all local data
        </button>
      </div>
    </section>
  );
}

function confirmClear(message: string, run: () => void) {
  if (window.confirm(message)) run();
}

function downloadProgress() {
  const progress: Record<string, unknown> = {};
  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index);
    if (!key?.startsWith("prepbench.")) continue;
    const raw = window.localStorage.getItem(key) ?? "";
    try {
      progress[key] = JSON.parse(raw) as unknown;
    } catch {
      progress[key] = raw;
    }
  }
  const blob = new Blob(
    [JSON.stringify({ exportedAt: new Date().toISOString(), progress }, null, 2)],
    { type: "application/json" },
  );
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "prepbench-progress.json";
  link.click();
  URL.revokeObjectURL(url);
}
