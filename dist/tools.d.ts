import { z } from "zod";
import { type QueryValue } from "./api.js";
export interface ToolDefinition {
    name: string;
    title: string;
    description: string;
    path: string;
    inputSchema: z.ZodRawShape;
    queryKeys: string[];
}
export declare const tools: ToolDefinition[];
export declare function pickQuery(tool: ToolDefinition, args: Record<string, unknown>): Record<string, QueryValue>;
export declare function runTool(tool: ToolDefinition, args: Record<string, unknown>): Promise<{
    isError: boolean;
    content: {
        type: "text";
        text: string;
    }[];
} | {
    content: {
        type: "text";
        text: string;
    }[];
    isError?: undefined;
}>;
