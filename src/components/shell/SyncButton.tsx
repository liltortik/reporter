"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { resolveRangeFromParams } from "@/lib/dateRange";

export interface LastSyncInfo {
  status: string;
  trigger: string;
  startedAt: string | number | Date;
  errorMessage: string | null;
  rowsWritten: number | null;
}

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function SyncButton({ projectId, lastSync }: { projectId: string; lastSync: LastSyncInfo | null }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSync() {
    setLoading(true);
    setError(null);
    try {
      // Sync the range the user is viewing so what's pulled matches what's shown.
      const { since, until } = resolveRangeFromParams({
        preset: searchParams.get("preset") ?? undefined,
        since: searchParams.get("since") ?? undefined,
        until: searchParams.get("until") ?? undefined,
      });
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, since, until }),
      });
      const body = await res.json();
      if (!body.ok) {
        setError(body.error ?? "Sync failed");
      } else {
        router.refresh();
      }
    } catch {
      setError("Could not reach the server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-2 text-[11px] text-muted">
      <button
        onClick={handleSync}
        disabled={loading}
        className="bg-panel2 border border-border rounded-md px-2.5 py-1.5 text-[12px] font-semibold text-text hover:border-accent/60 disabled:opacity-50"
      >
        {loading ? "Syncing…" : "Sync now"}
      </button>
      {error ? (
        <span className="text-red-fg">{error}</span>
      ) : lastSync ? (
        <span>
          Last sync: {lastSync.status === "error" ? <span className="text-red-fg">failed</span> : "ok"}{" "}
          ({timeAgo(new Date(lastSync.startedAt))}, {lastSync.trigger})
        </span>
      ) : (
        <span>Never synced</span>
      )}
    </div>
  );
}
