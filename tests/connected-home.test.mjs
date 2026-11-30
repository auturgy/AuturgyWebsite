import { readFile } from "node:fs/promises";
import { test } from "node:test";
import assert from "node:assert/strict";

test("the automation illustration exposes each idea as a labelled disclosure", async () => {
  const page = await readFile(new URL("../automations.html", import.meta.url), "utf8");
  const stylesheet = await readFile(new URL("../connected-home.css", import.meta.url), "utf8");
  const build = await readFile(new URL("../scripts/build.mjs", import.meta.url), "utf8");
  const hotspots = [...page.matchAll(/<details name="connected-home-ideas" class="home-hotspot (hotspot-[^"]+)"><summary><span class="sr-only">([^<]+)<\/span><\/summary><div class="home-bubble"><strong>([^<]+)<\/strong><p>([^<]+)<\/p><\/div><\/details>/g)];
  assert.equal(hotspots.length, 11);
  for (const [, className, label, title, description] of hotspots) {
    assert.equal(label, title);
    assert.ok(description.length > 0);
    assert.ok(stylesheet.includes(`.${className} summary`), `${className} has no position`);
  }
  assert.match(page, /href="connected-home\.css\?v=4"/);
  assert.ok(build.includes('"connected-home.css"'));
});
