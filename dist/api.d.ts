export declare const DEFAULT_API_BASE = "https://kg-services-data-api.apps.grok.bot";
export type QueryValue = string | number | boolean | undefined;
export interface ApiResult {
    status: number;
    ok: boolean;
    url: string;
    body: unknown;
}
export declare function apiBase(): string;
export declare function buildUrl(path: string, query: Record<string, QueryValue>): string;
export declare function getJson(path: string, query: Record<string, QueryValue>): Promise<ApiResult>;
