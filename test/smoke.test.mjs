import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const here = dirname(fileURLToPath(import.meta.url));
const serverPath = join(here, "..", "dist", "index.js");

const expected = [
  "search_uk_tenders",
  "search_eu_tenders",
  "search_clinical_trials",
  "search_uk_planning",
  "search_uk_cqc_providers",
  "search_uk_food_hygiene",
];

const calls = {
  search_uk_tenders: {
    args: { keyword: "solar", source: "fts", limit: 2 },
    keys: ["count", "tenders"],
    listKey: "tenders",
  },
  search_eu_tenders: {
    args: { keywords: "solar", scope: "ACTIVE", limit: 2, page: 1 },
    keys: ["total", "count", "page", "notices"],
    listKey: "notices",
  },
  search_clinical_trials: {
    args: { condition: "oncology", limit: 2 },
    keys: ["count", "studies"],
    listKey: "studies",
  },
  search_uk_planning: {
    args: { dataset: "brownfield-land", limit: 2 },
    keys: ["count", "dataset", "records"],
    listKey: "records",
  },
  search_uk_cqc_providers: {
    args: { localAuthority: "Lancashire", limit: 2 },
    keys: ["count", "source", "locations"],
    listKey: "locations",
  },
  search_uk_food_hygiene: {
    args: { postcode: "SW1A", limit: 2 },
    keys: ["count", "establishments"],
    listKey: "establishments",
  },
};

test("lists the six KG SERVICES tools and each returns the live API shape", { timeout: 120_000 }, async () => {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [serverPath],
    stderr: "pipe",
  });
  const client = new Client({ name: "kg-services-mcp-smoke", version: "1.0.0" });
  await client.connect(transport);
  try {
    const listed = await client.listTools();
    const names = listed.tools.map((tool) => tool.name).sort();
    assert.deepEqual(names, [...expected].sort());

    for (const name of expected) {
      const spec = calls[name];
      const result = await client.callTool({ name, arguments: spec.args });
      assert.equal(result.isError ?? false, false, `${name} returned an error: ${JSON.stringify(result.content)}`);
      const content = result.content;
      assert.ok(Array.isArray(content) && content[0]?.type === "text" && typeof content[0].text === "string", `${name} missing text content`);
      const body = JSON.parse(content[0].text ?? "");
      for (const key of spec.keys) {
        assert.ok(key in body, `${name} response missing ${key}: ${Object.keys(body).join(",")}`);
      }
      assert.ok(Array.isArray(body[spec.listKey]), `${name} ${spec.listKey} is not an array`);
      assert.equal(typeof body.count, "number", `${name} count is not a number`);
      console.log(`${name}: ok count=${String(body.count)} items=${(body[spec.listKey]).length}`);
    }
  } finally {
    await client.close();
  }
});
