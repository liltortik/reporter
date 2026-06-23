const GRAPH_HOST = "https://graph.facebook.com";
export const GRAPH_VERSION = "v21.0";
// Instagram insights metrics and the followers_count field require v22.0+; Ads Insights
// stays pinned to GRAPH_VERSION, so callers pass the version they need per request.
export const INSTAGRAM_GRAPH_VERSION = "v22.0";

export class MetaApiError extends Error {
  code?: number;
  type?: string;
  raw?: unknown;
  constructor(message: string, opts?: { code?: number; type?: string; raw?: unknown }) {
    super(message);
    this.name = "MetaApiError";
    this.code = opts?.code;
    this.type = opts?.type;
    this.raw = opts?.raw;
  }
}

// Graph API error codes that mean "back off and retry" rather than "this request is broken."
const RATE_LIMIT_CODES = new Set([4, 17, 32, 613]);

export function normalizeAccountId(adAccountId: string): string {
  return adAccountId.startsWith("act_") ? adAccountId : `act_${adAccountId}`;
}

export function buildGraphUrl(
  nodePath: string,
  accessToken: string,
  params: Record<string, string | number | undefined>,
  apiVersion: string = GRAPH_VERSION,
): string {
  const url = new URL(`${GRAPH_HOST}/${apiVersion}/${nodePath}`);
  url.searchParams.set("access_token", accessToken);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  return url.toString();
}

interface GraphApiResponse<T> {
  data?: T[];
  paging?: { next?: string };
  error?: { message?: string; code?: number; type?: string };
}

async function requestJson<T>(url: string): Promise<GraphApiResponse<T>> {
  const res = await fetch(url);
  let body: GraphApiResponse<T>;
  try {
    body = await res.json();
  } catch {
    throw new MetaApiError(`Meta API returned a non-JSON response (HTTP ${res.status})`);
  }
  if (body?.error) {
    throw new MetaApiError(body.error.message ?? "Unknown Meta API error", {
      code: body.error.code,
      type: body.error.type,
      raw: body.error,
    });
  }
  if (!res.ok) {
    throw new MetaApiError(`Meta API HTTP ${res.status}`, { raw: body });
  }
  return body;
}

export async function requestWithRetry<T>(url: string, maxRetries = 3): Promise<GraphApiResponse<T>> {
  let attempt = 0;
  for (;;) {
    try {
      return await requestJson<T>(url);
    } catch (err) {
      attempt++;
      const isRateLimit = err instanceof MetaApiError && err.code !== undefined && RATE_LIMIT_CODES.has(err.code);
      if (!isRateLimit || attempt > maxRetries) throw err;
      const backoffMs = 1000 * 4 ** (attempt - 1); // 1s, 4s, 16s
      await new Promise((resolve) => setTimeout(resolve, backoffMs));
    }
  }
}

export async function fetchAllPages<T>(initialUrl: string): Promise<T[]> {
  const out: T[] = [];
  let url: string | undefined = initialUrl;
  while (url) {
    const body: GraphApiResponse<T> = await requestWithRetry<T>(url);
    out.push(...(body.data ?? []));
    url = body.paging?.next;
  }
  return out;
}

// Node field reads (e.g. /{ig-user-id}?fields=followers_count) return a bare object rather
// than the { data: [...] } envelope, so they need their own request path with the same
// error handling and rate-limit backoff as requestWithRetry.
export async function requestObject<T>(url: string, maxRetries = 3): Promise<T> {
  let attempt = 0;
  for (;;) {
    try {
      const res = await fetch(url);
      let body: unknown;
      try {
        body = await res.json();
      } catch {
        throw new MetaApiError(`Meta API returned a non-JSON response (HTTP ${res.status})`);
      }
      const error = (body as { error?: { message?: string; code?: number; type?: string } }).error;
      if (error) {
        throw new MetaApiError(error.message ?? "Unknown Meta API error", {
          code: error.code,
          type: error.type,
          raw: error,
        });
      }
      if (!res.ok) throw new MetaApiError(`Meta API HTTP ${res.status}`, { raw: body });
      return body as T;
    } catch (err) {
      attempt++;
      const isRateLimit = err instanceof MetaApiError && err.code !== undefined && RATE_LIMIT_CODES.has(err.code);
      if (!isRateLimit || attempt > maxRetries) throw err;
      const backoffMs = 1000 * 4 ** (attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, backoffMs));
    }
  }
}
