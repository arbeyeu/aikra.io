import { test } from "node:test";
import assert from "node:assert/strict";
import { makeServer } from "./server.js";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { database } from "./db.js";
test("marketing pages and demo requests", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "aikra-"));
  const path = join(dir, "test.db");
  const server = makeServer(path);
  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    rmSync(dir, { recursive: true, force: true });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = "http://127.0.0.1:" + server.address().port;
  for (const page of [
    "/",
    "/product",
    "/services",
    "/teams",
    "/calling-controls",
    "/ai-copilot",
    "/privacy",
    "/sitemap.xml", "/robots.txt", "/terrain.webp", "/share.jpg",
    "/receptionist", "/lead-generation", "/operations-management", "/email-automation",
    "/a.svg",
    "/app.js",
  ])
    assert.equal((await fetch(url + page)).status, 200);
  for (const path of ["/pricing", "/server.js", "/data/aikra.db", "/constructor"])
    assert.equal((await fetch(url + path)).status, 404);
  for (const [path, destination] of Object.entries({ product: "/services", teams: "/#solutions", "ai-copilot": "/services", "calling-controls": "/#process" })) {
    const response = await fetch(url + "/" + path, { redirect: "manual" });
    assert.equal(response.status, 308);
    assert.equal(response.headers.get("location"), destination);
  }
  const info = {
    name: "Alex Lee",
    email: "alex@example.com",
    size: "1–5",
    date: "2099-10-15",
  };
  const submit = (fields = {}) =>
    fetch(url + "/api/demos", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...info, ...fields }),
    });
  for (const obj of [
    { email: "invalid" },
    { name: " " },
    { size: "x" },
    { date: "2020-01-01" },
    { date: "2099-02-30" },
  ])
    assert.equal((await submit(obj)).status, 400);
  assert.equal((await submit({ name: "x".repeat(5000) })).status, 413);
  const first = await submit();
  assert.equal(first.status, 200);
  assert.deepEqual(await first.json(), { accepted: true });
  assert.deepEqual(await (await submit()).json(), { accepted: true });
  const db = database(path);
  assert.equal(
    db.prepare("SELECT email FROM requests").get().email,
    info.email,
  );
  assert.equal(db.prepare("SELECT count(*) AS n FROM requests").get().n, 1);
  db.close();
});
