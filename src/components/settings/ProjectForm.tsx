"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { KpiConfig } from "@/server/db/schema";

interface ThresholdRow {
  metricKey: string;
  green: string;
  yellow: string;
}

export interface EditableProject {
  id: string;
  name: string;
  adAccountId: string;
  businessGroup: string | null;
  accessTokenOverride: string | null;
  instagramUserId: string | null;
  kpiConfig: KpiConfig;
}

const inputClass = "w-full bg-panel2 text-text border border-border rounded-lg px-3 py-2 text-[13px]";
const labelClass = "block text-[11px] uppercase tracking-wide text-muted mb-1.5";

function thresholdsToRows(thresholds: KpiConfig["thresholds"]): ThresholdRow[] {
  const rows = Object.entries(thresholds).map(([metricKey, { green, yellow }]) => ({
    metricKey,
    green: String(green),
    yellow: String(yellow),
  }));
  return rows.length > 0 ? rows : [{ metricKey: "", green: "", yellow: "" }];
}

export function ProjectForm({
  project,
  onSaved,
  onCancel,
}: {
  project?: EditableProject;
  onSaved?: () => void;
  onCancel?: () => void;
}) {
  const isEditing = project !== undefined;
  const router = useRouter();
  const [name, setName] = useState(project?.name ?? "");
  const [adAccountId, setAdAccountId] = useState(project?.adAccountId ?? "");
  const [businessGroup, setBusinessGroup] = useState(project?.businessGroup ?? "");
  const [accessTokenOverride, setAccessTokenOverride] = useState(project?.accessTokenOverride ?? "");
  const [instagramUserId, setInstagramUserId] = useState(project?.instagramUserId ?? "");
  const [primaryKpi, setPrimaryKpi] = useState(project?.kpiConfig.primaryKpi ?? "");
  const [volumeKpi, setVolumeKpi] = useState(project?.kpiConfig.volumeKpi ?? "");
  const [secondaryKpi, setSecondaryKpi] = useState(project?.kpiConfig.secondaryKpi ?? "");
  const [attributionWindow, setAttributionWindow] = useState(
    project?.kpiConfig.attributionWindow ?? "7-day click / 1-day view",
  );
  const [thresholds, setThresholds] = useState<ThresholdRow[]>(
    project ? thresholdsToRows(project.kpiConfig.thresholds) : [{ metricKey: "", green: "", yellow: "" }],
  );
  const [campaignOverridesJson, setCampaignOverridesJson] = useState(
    project ? JSON.stringify(project.kpiConfig.campaignOverrides ?? {}, null, 2) : "{}",
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateThreshold(i: number, field: keyof ThresholdRow, value: string) {
    setThresholds((rows) => rows.map((r, idx) => (idx === i ? { ...r, [field]: value } : r)));
  }

  function resetForm() {
    setName("");
    setAdAccountId("");
    setBusinessGroup("");
    setAccessTokenOverride("");
    setInstagramUserId("");
    setPrimaryKpi("");
    setVolumeKpi("");
    setSecondaryKpi("");
    setThresholds([{ metricKey: "", green: "", yellow: "" }]);
    setCampaignOverridesJson("{}");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    let campaignOverrides: unknown;
    try {
      campaignOverrides = JSON.parse(campaignOverridesJson || "{}");
    } catch {
      setError("Campaign overrides must be valid JSON.");
      return;
    }

    const thresholdsObj: Record<string, { green: number; yellow: number }> = {};
    for (const row of thresholds) {
      if (!row.metricKey) continue;
      thresholdsObj[row.metricKey] = { green: parseFloat(row.green) || 0, yellow: parseFloat(row.yellow) || 0 };
    }

    setSubmitting(true);
    const res = await fetch(isEditing ? `/api/projects/${project.id}` : "/api/projects", {
      method: isEditing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        adAccountId,
        businessGroup: businessGroup || undefined,
        accessTokenOverride: accessTokenOverride || undefined,
        instagramUserId: instagramUserId || undefined,
        kpiConfig: {
          primaryKpi,
          volumeKpi,
          secondaryKpi: secondaryKpi || undefined,
          attributionWindow,
          thresholds: thresholdsObj,
          campaignOverrides,
        },
      }),
    });
    setSubmitting(false);

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? (isEditing ? "Failed to save changes" : "Failed to add project"));
      return;
    }
    if (isEditing) {
      onSaved?.();
    } else {
      resetForm();
    }
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="bg-panel border border-border rounded-xl p-5 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Name</label>
          <input
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="White Rabbit - BAR"
            required
          />
        </div>
        <div>
          <label className={labelClass}>Ad Account ID</label>
          <input
            className={inputClass}
            value={adAccountId}
            onChange={(e) => setAdAccountId(e.target.value)}
            placeholder="1192932295908610"
            required
          />
        </div>
        <div>
          <label className={labelClass}>Business Group</label>
          <input
            className={inputClass}
            value={businessGroup}
            onChange={(e) => setBusinessGroup(e.target.value)}
            placeholder="White Rabbit Parks"
          />
        </div>
        <div>
          <label className={labelClass}>Access Token Override (optional)</label>
          <input
            className={inputClass}
            type="password"
            value={accessTokenOverride}
            onChange={(e) => setAccessTokenOverride(e.target.value)}
            placeholder="Falls back to META_ACCESS_TOKEN"
          />
        </div>
        <div>
          <label className={labelClass}>Instagram Account ID (optional)</label>
          <input
            className={inputClass}
            value={instagramUserId}
            onChange={(e) => setInstagramUserId(e.target.value)}
            placeholder="17841405822304914 — enables follower & engagement sync"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Primary KPI</label>
          <input
            className={inputClass}
            value={primaryKpi}
            onChange={(e) => setPrimaryKpi(e.target.value)}
            placeholder="Instagram Follows"
            required
          />
        </div>
        <div>
          <label className={labelClass}>Volume KPI</label>
          <input
            className={inputClass}
            value={volumeKpi}
            onChange={(e) => setVolumeKpi(e.target.value)}
            placeholder="Instagram Profile Visits"
            required
          />
        </div>
        <div>
          <label className={labelClass}>Secondary KPI (optional)</label>
          <input
            className={inputClass}
            value={secondaryKpi}
            onChange={(e) => setSecondaryKpi(e.target.value)}
            placeholder="Post Engagement"
          />
        </div>
        <div>
          <label className={labelClass}>Attribution Window</label>
          <input
            className={inputClass}
            value={attributionWindow}
            onChange={(e) => setAttributionWindow(e.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label className={labelClass}>Thresholds (metric key → green / yellow ceiling)</label>
          <button
            type="button"
            onClick={() => setThresholds((r) => [...r, { metricKey: "", green: "", yellow: "" }])}
            className="text-accent text-[12px]"
          >
            + Add row
          </button>
        </div>
        <div className="space-y-2">
          {thresholds.map((row, i) => (
            <div key={i} className="grid grid-cols-[2fr_1fr_1fr_auto] gap-2">
              <input
                className={inputClass}
                placeholder="cost_per_follow"
                value={row.metricKey}
                onChange={(e) => updateThreshold(i, "metricKey", e.target.value)}
              />
              <input
                className={inputClass}
                placeholder="green ≤"
                value={row.green}
                onChange={(e) => updateThreshold(i, "green", e.target.value)}
              />
              <input
                className={inputClass}
                placeholder="yellow ≤"
                value={row.yellow}
                onChange={(e) => updateThreshold(i, "yellow", e.target.value)}
              />
              <button
                type="button"
                onClick={() => setThresholds((rows) => rows.filter((_, idx) => idx !== i))}
                className="text-muted hover:text-red-fg text-[12px] px-2"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className={labelClass}>Campaign KPI overrides (advanced, JSON)</label>
        <textarea
          className={`${inputClass} font-mono text-[12px]`}
          rows={5}
          value={campaignOverridesJson}
          onChange={(e) => setCampaignOverridesJson(e.target.value)}
          placeholder='{"Exact Campaign Name": {"objective": "OUTCOME_ENGAGEMENT", "kpis": [{"label": "Post Engagement", "metricKey": "Post Engagement"}]}}'
        />
      </div>

      {error && <div className="text-red-fg text-[13px]">{error}</div>}

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="bg-accent text-[#0d0f12] font-semibold rounded-lg px-4 py-2 text-[13px] disabled:opacity-50"
        >
          {isEditing ? (submitting ? "Saving…" : "Save changes") : submitting ? "Adding…" : "Add project"}
        </button>
        {isEditing && (
          <button
            type="button"
            onClick={() => onCancel?.()}
            disabled={submitting}
            className="border border-border text-muted hover:text-text rounded-lg px-4 py-2 text-[13px] disabled:opacity-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
