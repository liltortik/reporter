import { z } from "zod";

export const kpiThresholdSchema = z.object({ green: z.number(), yellow: z.number() });

export const campaignKpiOverrideSchema = z.object({
  objective: z.string(),
  kpis: z.array(z.object({ label: z.string(), metricKey: z.string() })),
});

export const kpiConfigSchema = z.object({
  primaryKpi: z.string().min(1),
  volumeKpi: z.string().min(1),
  secondaryKpi: z.string().optional(),
  attributionWindow: z.string().min(1),
  thresholds: z.record(z.string(), kpiThresholdSchema),
  campaignOverrides: z.record(z.string(), campaignKpiOverrideSchema),
});

export const projectInputSchema = z.object({
  name: z.string().min(1),
  adAccountId: z.string().min(1),
  businessGroup: z.string().optional(),
  accessTokenOverride: z.string().optional(),
  instagramUserId: z.string().optional(),
  kpiConfig: kpiConfigSchema,
});
