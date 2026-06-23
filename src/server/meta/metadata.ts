import { buildGraphUrl, fetchAllPages, normalizeAccountId } from "./client";

export interface CampaignMeta {
  id: string;
  name: string;
  objective?: string;
  status?: string;
}

export function fetchCampaignMeta(adAccountId: string, accessToken: string): Promise<CampaignMeta[]> {
  const url = buildGraphUrl(`${normalizeAccountId(adAccountId)}/campaigns`, accessToken, {
    fields: "id,name,objective,status",
    limit: 500,
  });
  return fetchAllPages<CampaignMeta>(url);
}

export interface AdCreativeMeta {
  id: string;
  name: string;
  campaign_id?: string;
  creative?: { thumbnail_url?: string; image_url?: string };
}

export function fetchAdCreativeMeta(adAccountId: string, accessToken: string): Promise<AdCreativeMeta[]> {
  const url = buildGraphUrl(`${normalizeAccountId(adAccountId)}/ads`, accessToken, {
    fields: "id,name,campaign_id,creative{thumbnail_url,image_url}",
    limit: 500,
  });
  return fetchAllPages<AdCreativeMeta>(url);
}
