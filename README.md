# KG SERVICES MCP Server
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-kjgservices-kg-services-mcp-5be2c51b/badge.svg)](https://www.tensorblock.co/mcp/servers/github-kjgservices-kg-services-mcp-5be2c51b)


Model Context Protocol server for live UK and EU public data from [KG SERVICES](https://kjgservices.co.uk).

It exposes six read-only tools over stdio. Each tool calls the public [KG SERVICES Data API](https://api.kjgservices.co.uk) and returns the API JSON unchanged. No API key is required.

## Tools

| Tool | API route | What it returns |
| --- | --- | --- |
| `search_uk_tenders` | `GET /v1/uk-tenders` | UK public tenders from Find a Tender and Contracts Finder |
| `search_eu_tenders` | `GET /v1/eu-tenders` | EU public tenders from TED Europa |
| `search_clinical_trials` | `GET /v1/clinical-trials` | ClinicalTrials.gov studies |
| `search_uk_planning` | `GET /v1/uk-planning` | UK Planning Data, including brownfield land and planning constraints |
| `search_uk_cqc_providers` | `GET /v1/uk-cqc` | CQC registered care providers |
| `search_uk_food_hygiene` | `GET /v1/uk-food-hygiene` | FSA food hygiene ratings |

### Parameters

| Tool | Query parameters |
| --- | --- |
| `search_uk_tenders` | `source` (`both`, `fts`, `contracts-finder`; default `fts`), `keyword`, `cpv`, `stage` (`tender`, `planning`, `award`), `limit` (1–100, default 20) |
| `search_eu_tenders` | `keywords`, `cpv`, `country` (3-letter ISO codes), `scope` (`ACTIVE`, `ALL`; default `ACTIVE`), `publishedFrom` (`YYYY-MM-DD`), `excludeAlcohol` (default `true`), `limit`, `page` |
| `search_clinical_trials` | `condition`, `intervention`, `sponsor`, `country`, `status` (default `RECRUITING`; `ALL` disables the filter), `sponsorClass`, `phase`, `requireEmail`, `limit`, `pageToken` |
| `search_uk_planning` | `dataset` (`brownfield-land`, `conservation-area`, `listed-building`, `article-4-direction-area`), `q` (keyword, UK postcode, or UPRN), `limit`, `page` |
| `search_uk_cqc_providers` | `careHome` (`Y`, `N`), `localAuthority`, `region`, `q`, `limit` |
| `search_uk_food_hygiene` | `name`, `address`, `postcode`, `ratingKey` (`0`–`5`), `businessTypeId`, `localAuthorityId`, `limit` |

Response shapes match the live OpenAPI document: [openapi.json](https://api.kjgservices.co.uk/openapi.json).

## Quick start

Requires Node.js 18 or later.

```bash
npx -y github:kjgservices/kg-services-mcp
```

The package is installed from GitHub and built on install. It is not published to the npm registry.

### Claude Desktop

Add this to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "kg-services": {
      "command": "npx",
      "args": ["-y", "github:kjgservices/kg-services-mcp"]
    }
  }
}
```

### Cursor

Add this to `.cursor/mcp.json` in a project, or to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "kg-services": {
      "command": "npx",
      "args": ["-y", "github:kjgservices/kg-services-mcp"]
    }
  }
}
```

Optional: set `KG_SERVICES_API_BASE` to point the server at another deployment of the same API. The default is `https://api.kjgservices.co.uk`.

## Local development

```bash
git clone https://github.com/kjgservices/kg-services-mcp.git
cd kg-services-mcp
npm install
npm test
```

`npm test` builds the server, starts it over stdio, lists the six tools, and calls each one against the live API.

## Related KG SERVICES products

- [KG Radar](https://radar.kjgservices.co.uk): web dashboard with CSV/JSON export and watchlists
- [RapidAPI Hub](https://rapidapi.com/kgservices/api/kg-services-eu-uk-tenders-and-clinical-trials1): hosted API plans
- [Apify Store](https://apify.com/kg-services): Actors for scheduled runs and exports
- [KG SERVICES Hub](https://kjgservices.co.uk): catalog, API explorer, and automation templates

## Listed on Glama

[![kjgservices/kg-services-mcp MCP server](https://glama.ai/mcp/servers/kjgservices/kg-services-mcp/badges/score.svg)](https://glama.ai/mcp/servers/kjgservices/kg-services-mcp)

## License

[MIT](LICENSE)
