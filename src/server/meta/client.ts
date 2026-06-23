const GRAPH_VERSION = "v21.0";
const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_VERSION}`;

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
): string {
  const url = new URL(`${GRAPH_BASE}/${nodePath}`);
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
