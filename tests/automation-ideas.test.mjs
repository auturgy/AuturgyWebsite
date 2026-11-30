import { access, readFile } from "node:fs/promises";
import { test } from "node:test";
import assert from "node:assert/strict";

test("each automation category has a unique, deployable background", async () => {
  const root = new URL("../", import.meta.url);
  const read = (file) => readFile(new URL(file, root), "utf8");
  const [page, stylesheet, build] = await Promise.all([
    read("automations.html"), read("automation-ideas.css"), read("scripts/build.mjs"),
  ]);
  for (const category of ["lighting", "comfort", "energy", "security", "safety", "routines", "shading", "garden", "alerts"]) {
    const asset = `idea-${category}.webp`;
    assert.ok(page.includes(`class="idea-card idea-${category}"`), `missing ${category} card`);
    assert.ok(stylesheet.includes(`url("${asset}")`), `missing ${category} background`);
    assert.ok(build.includes(`"${asset}"`), `missing ${asset} from build`);
    await access(new URL(asset, root));
  }
  assert.ok(page.includes('href="automation-ideas.css?v=1"'));
  assert.ok(build.includes('"automation-ideas.css"'));
});
