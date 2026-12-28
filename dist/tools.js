import { z } from "zod";
import { getJson } from "./api.js";
const limit = z
    .number()
    .int()
    .min(1)
    .max(100)
    .optional()
    .describe("Maximum results to return, from 1 to 100. Default 20.");
const page = z
    .number()
    .int()
    .min(1)
    .optional()
    .describe("1-based result page. Default 1.");
export const tools = [
    {
        name: "search_uk_tenders",
        title: "Search UK tenders",
        description: "Search live UK public tenders from Find a Tender and Contracts Finder via GET /v1/uk-tenders. Returns { count, tenders }.",
        path: "/v1/uk-tenders",
        queryKeys: ["source", "keyword", "cpv", "stage", "limit"],
        inputSchema: {
            source: z
                .enum(["both", "fts", "contracts-finder"])
                .optional()
                .describe("Notice source. Default fts (Find a Tender). Use both or contracts-finder to change it."),
            keyword: z.string().optional().describe("Keyword filter, for example solar."),
            cpv: z.string().optional().describe("Comma-separated CPV codes or prefixes, for example 45000000,72000000."),
            stage: z.enum(["tender", "planning", "award"]).optional().describe("Procurement stage."),
            limit,
        },
    },
    {
        name: "search_eu_tenders",
        title: "Search EU tenders",
        description: "Search live EU public tenders from TED Europa via GET /v1/eu-tenders. Returns { total, count, page, notices }.",
        path: "/v1/eu-tenders",
        queryKeys: ["keywords", "cpv", "country", "scope", "publishedFrom", "excludeAlcohol", "limit", "page"],
        inputSchema: {
            keywords: z
                .string()
                .optional()
                .describe("Free-text keywords. Comma-separated values are combined with OR, for example solar,construction."),
            cpv: z.string().optional().describe("Comma-separated CPV codes or prefixes, for example 45000000,72000000."),
            country: z.string().optional().describe("Comma-separated 3-letter ISO country codes, for example DEU,FRA."),
            scope: z.enum(["ACTIVE", "ALL"]).optional().describe("TED search scope. ACTIVE returns currently open notices. Default ACTIVE."),
            publishedFrom: z
                .string()
                .regex(/^\d{4}-\d{2}-\d{2}$/)
                .optional()
                .describe("Earliest publication date in YYYY-MM-DD."),
            excludeAlcohol: z
                .boolean()
                .optional()
                .describe("When true, exclude alcohol and gambling CPV codes. Default true."),
            limit,
            page,
        },
    },
    {
        name: "search_clinical_trials",
        title: "Search clinical trials",
        description: "Search live clinical trials from ClinicalTrials.gov via GET /v1/clinical-trials. Returns { totalCount, count, nextPageToken, studies }.",
        path: "/v1/clinical-trials",
        queryKeys: [
            "condition",
            "intervention",
            "sponsor",
            "country",
            "status",
            "sponsorClass",
            "phase",
            "requireEmail",
            "limit",
            "pageToken",
        ],
        inputSchema: {
            condition: z.string().optional().describe("Condition or disease, for example oncology."),
            intervention: z.string().optional().describe("Intervention, for example pembrolizumab."),
            sponsor: z.string().optional().describe("Sponsor name, for example Pfizer."),
            country: z.string().optional().describe("Location country or city, for example United Kingdom."),
            status: z
                .string()
                .optional()
                .describe("Overall recruitment status. Default RECRUITING. Use ALL to disable the status filter."),
            sponsorClass: z.string().optional().describe("Lead sponsor class, for example INDUSTRY."),
            phase: z.string().optional().describe("Study phase, for example PHASE3."),
            requireEmail: z
                .boolean()
                .optional()
                .describe("When true, keep only studies that publish a contact email. Default false."),
            limit,
            pageToken: z.string().optional().describe("Pass nextPageToken from the previous response to fetch the next page."),
        },
    },
    {
        name: "search_uk_planning",
        title: "Search UK planning data",
        description: "Search official UK Planning Data via GET /v1/uk-planning. Default dataset is brownfield-land. Returns { count, dataset, records }.",
        path: "/v1/uk-planning",
        queryKeys: ["dataset", "q", "limit", "page"],
        inputSchema: {
            dataset: z
                .enum(["brownfield-land", "conservation-area", "listed-building", "article-4-direction-area"])
                .optional()
                .describe("Planning dataset. Default brownfield-land."),
            q: z.string().optional().describe("Keyword, UK postcode, or UPRN, for example YO1 7HH."),
            limit,
            page: z
                .number()
                .int()
                .min(1)
                .optional()
                .describe("1-based page used when q is not a free-text keyword. Default 1."),
        },
    },
    {
        name: "search_uk_cqc_providers",
        title: "Search UK CQC providers",
        description: "Search registered care locations from official CQC public data via GET /v1/uk-cqc. Phone numbers are not returned. Returns { count, source, locations }.",
        path: "/v1/uk-cqc",
        queryKeys: ["careHome", "localAuthority", "region", "q", "limit"],
        inputSchema: {
            careHome: z.enum(["Y", "N"]).optional().describe("Y keeps residential and nursing homes. N excludes them."),
            localAuthority: z.string().optional().describe("Local authority, for example Lancashire."),
            region: z.string().optional().describe("Region, for example North West."),
            q: z.string().optional().describe("Keyword matched against name, postcode, local authority, and region."),
            limit,
        },
    },
    {
        name: "search_uk_food_hygiene",
        title: "Search UK food hygiene ratings",
        description: "Search official FSA food hygiene ratings via GET /v1/uk-food-hygiene. When no filter is supplied, the API applies name=bakery. Pubs, bars, nightclubs, breweries, wineries, casinos, and betting shops are excluded. Returns { count, establishments }.",
        path: "/v1/uk-food-hygiene",
        queryKeys: ["name", "address", "postcode", "ratingKey", "businessTypeId", "localAuthorityId", "limit"],
        inputSchema: {
            name: z.string().optional().describe("Business name filter, for example bakery."),
            address: z.string().optional().describe("Address text passed to the FSA address search, for example Whitehall."),
            postcode: z.string().optional().describe("UK postcode or postcode district, for example SW1A."),
            ratingKey: z.enum(["5", "4", "3", "2", "1", "0"]).optional().describe("Food hygiene rating from 0 to 5."),
            businessTypeId: z
                .number()
                .int()
                .optional()
                .describe("Official FSA business type id. 7843 (pub/bar/nightclub) always returns an empty list."),
            localAuthorityId: z.number().int().optional().describe("Official FSA local authority id. Westminster is 120."),
            limit,
        },
    },
];
export function pickQuery(tool, args) {
    const query = {};
    for (const key of tool.queryKeys) {
        const value = args[key];
        if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
            query[key] = value;
        }
    }
    return query;
}
export async function runTool(tool, args) {
    const result = await getJson(tool.path, pickQuery(tool, args));
    const text = typeof result.body === "string" ? result.body : JSON.stringify(result.body, null, 2);
    if (!result.ok) {
        return {
            isError: true,
            content: [
                {
                    type: "text",
                    text: `KG SERVICES API returned HTTP ${result.status} for ${result.url}\n${text}`,
                },
            ],
        };
    }
    return {
        content: [{ type: "text", text }],
    };
}
