export const DEFAULT_API_BASE = "https://kg-services-data-api.apps.grok.bot";

export type QueryValue = string | number | boolean | undefined;

export interface ApiResult {
  status: number;
  ok: boolean;
  url: string;
  body: unknown;
}

export function apiBase(): string {
  const fromEnv = process.env.KG_SERVICES_API_BASE?.trim();
  return (fromEnv && fromEnv.length > 0 ? fromEnv : DEFAULT_API_BASE).replace(/\/+$/, "");
}

export function buildUrl(path: string, query: Record<string, QueryValue>): string {
  const url = new URL(path, apiBase() + "/");
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "") continue;
    url.searchParams.set(key, String(value));
  }
  return url.toString();
}

export async function getJson(path: string, query: Record<string, QueryValue>): Promise<ApiResult> {
  const url = buildUrl(path, query);
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "kg-services-mcp/1.0.0",
    },
    signal: AbortSignal.timeout(30_000),
  });
  const text = await response.text();
  let body: unknown = text;
  try {
    body = text.length > 0 ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: response.status, ok: response.ok, url, body };
}
