import { sqliteTable, text, integer, real, uniqueIndex, index } from "drizzle-orm/sqlite-core";

export type KpiThreshold = { green: number; yellow: number };

export type CampaignKpiOverride = {
  objective: string;
  kpis: Array<{ label: string; metricKey: string }>;
};

export type KpiConfig = {
  primaryKpi: string;
  volumeKpi: string;
  secondaryKpi?: string;
  attributionWindow: string;
  thresholds: Record<string, KpiThreshold>;
  campaignOverrides: Record<string, CampaignKpiOverride>;
};

export const projects = sqliteTable(
  "projects",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    adAccountId: text("ad_account_id").notNull(),
    businessGroup: text("business_group"),
    accessTokenOverride: text("access_token_override"),
    instagramUserId: text("instagram_user_id"),
    kpiConfig: text("kpi_config", { mode: "json" }).$type<KpiConfig>().notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (t) => [uniqueIndex("projects_ad_account_idx").on(t.adAccountId)],
);

export const accountDailyMetrics = sqliteTable(
  "account_daily_metrics",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    spend: real("spend").notNull().default(0),
    impressions: integer("impressions").notNull().default(0),
    reach: integer("reach").notNull().default(0),
    clicks: integer("clicks").notNull().default(0),
    pageEngagement: integer("page_engagement").notNull().default(0),
    videoViews: integer("video_views").notNull().default(0),
    resultValue: real("result_value"),
    resultType: text("result_type"),
    // All KPI labels resolved against this row's `actions[]` (primary/volume/secondary),
    // not just the one headline pair above — a project can track more than one KPI at once.
    resultsJson: text("results_json", { mode: "json" }).$type<Record<string, number>>(),
  },
  (t) => [
    uniqueIndex("acct_daily_uniq").on(t.projectId, t.date),
    index("acct_daily_proj_date_idx").on(t.projectId, t.date),
  ],
);

// Meta has no historical follower endpoint, so `followersCount` is a daily snapshot and
// growth is derived by diffing it across dates. Engagement columns are the account-level
// aggregate over the sync's [since, until] window, keyed to the sync day.
export const instagramDailyMetrics = sqliteTable(
  "instagram_daily_metrics",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    followersCount: integer("followers_count"),
    mediaCount: integer("media_count"),
    reach: integer("reach").notNull().default(0),
    totalInteractions: integer("total_interactions").notNull().default(0),
    accountsEngaged: integer("accounts_engaged").notNull().default(0),
  },
  (t) => [
    uniqueIndex("ig_daily_uniq").on(t.projectId, t.date),
    index("ig_daily_proj_date_idx").on(t.projectId, t.date),
  ],
);

export const campaignDailyMetrics = sqliteTable(
  "campaign_daily_metrics",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    campaignId: text("campaign_id").notNull(),
    campaignName: text("campaign_name").notNull(),
    objective: text("objective"),
    status: text("status"),
    date: text("date").notNull(),
    spend: real("spend").notNull().default(0),
    impressions: integer("impressions").notNull().default(0),
    reach: integer("reach").notNull().default(0),
    clicks: integer("clicks").notNull().default(0),
    pageEngagement: integer("page_engagement").notNull().default(0),
    videoViews: integer("video_views").notNull().default(0),
    resultValue: real("result_value"),
    resultType: text("result_type"),
    resultsJson: text("results_json", { mode: "json" }).$type<Record<string, number>>(),
  },
  (t) => [
    uniqueIndex("camp_daily_uniq").on(t.projectId, t.campaignId, t.date),
    index("camp_daily_proj_date_idx").on(t.projectId, t.date),
  ],
);

export const breakdownSnapshots = sqliteTable(
  "breakdown_snapshots",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    dimension: text("dimension").notNull(),
    dimensionValue: text("dimension_value").notNull(),
    rangeSince: text("range_since").notNull(),
    rangeUntil: text("range_until").notNull(),
    spend: real("spend").notNull().default(0),
    impressions: integer("impressions").notNull().default(0),
    reach: integer("reach").notNull().default(0),
    clicks: integer("clicks").notNull().default(0),
    resultValue: real("result_value"),
    resultType: text("result_type"),
    fetchedAt: integer("fetched_at", { mode: "timestamp" }).notNull(),
  },
  (t) => [
    uniqueIndex("breakdown_uniq").on(
      t.projectId,
      t.dimension,
      t.dimensionValue,
      t.rangeSince,
      t.rangeUntil,
    ),
    index("breakdown_proj_dim_idx").on(t.projectId, t.dimension),
  ],
);

export const adMetrics = sqliteTable(
  "ad_metrics",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    adId: text("ad_id").notNull(),
    adName: text("ad_name").notNull(),
    campaignId: text("campaign_id").notNull(),
    thumbnailUrl: text("thumbnail_url"),
    date: text("date").notNull(),
    spend: real("spend").notNull().default(0),
    impressions: integer("impressions").notNull().default(0),
    clicks: integer("clicks").notNull().default(0),
    videoViews: integer("video_views").notNull().default(0),
    resultValue: real("result_value"),
    resultType: text("result_type"),
  },
  (t) => [
    uniqueIndex("ad_metrics_uniq").on(t.projectId, t.adId, t.date),
    index("ad_metrics_proj_date_idx").on(t.projectId, t.date),
  ],
);

export const syncLog = sqliteTable(
  "sync_log",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    startedAt: integer("started_at", { mode: "timestamp" }).notNull(),
    finishedAt: integer("finished_at", { mode: "timestamp" }),
    status: text("status").notNull(), // 'running' | 'success' | 'error'
    trigger: text("trigger").notNull(), // 'manual' | 'scheduled' | 'boot' | 'seed'
    rangeSince: text("range_since"),
    rangeUntil: text("range_until"),
    rowsWritten: integer("rows_written"),
    errorMessage: text("error_message"),
  },
  (t) => [index("sync_log_proj_idx").on(t.projectId, t.startedAt)],
);
