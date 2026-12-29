import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { createServer } from "node:http";
import { mkdtemp, readFile, writeFile, readdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { slugify } from "../dist/utils/fs.js";
import { chunkDocument } from "../dist/llm/chunker.js";

const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
const run = promisify(execFile);

test("slugs and chunks", () => {
  assert.equal(slugify("CI/CD"), "ci-cd");
  assert.equal(slugify("Café"), "cafe");
  assert.equal(slugify("机器学习"), "机器学习");
  assert.ok(chunkDocument("a".repeat(50000), 1000).every((c) => c.length <= 4000));
});

test("failed compile is retried; good compile writes articles", async () => {
  let ok = false;
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (d) => (body += d));
    req.on("end", () => {
      res.setHeader("content-type", "application/json");
      if (!ok) { res.statusCode = 401; return res.end('{"type":"error"}'); }
      const text = body.includes("Extract all distinct")
        ? '[{"name":"Water Meter","summary":"s","related":[],"passages":["p"]}]'
        : "---\ntitle: Water Meter\n---\nA water meter measures flow.";
      res.end(JSON.stringify({ content: [{ type: "thinking", thinking: "" }, { type: "text", text }] }));
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const env = { ...process.env, ANTHROPIC_API_KEY: "test", CLAUDE_CODE_USE_VERTEX: "0",
    ANTHROPIC_BASE_URL: `http://127.0.0.1:${server.address().port}`, NO_PROXY: "127.0.0.1" };
  const dir = await mkdtemp(path.join(os.tmpdir(), "ws-"));
  const ws = (...a) => run("node", [cli, ...a], { cwd: dir, env });
  try {
    await ws("init");
    const source = "# Note\n\nArray<string>\n";
    await writeFile(path.join(dir, "raw/a.md"), source);
    await ws("ingest");
    assert.equal(await readFile(path.join(dir, "raw/a.md"), "utf-8"), source);
    await assert.rejects(ws("compile"));
    ok = true;
    await ws("compile");
    assert.deepEqual(await readdir(path.join(dir, "wiki/concepts")), ["water-meter.md"]);
  } finally {
    server.close();
  }
});
