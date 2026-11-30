import { access, readFile } from "node:fs/promises";
import { test } from "node:test";
import assert from "node:assert/strict";
import { automationIdeas, renderAutomationPage } from "../scripts/automation-pages.mjs";
import { renderAutomationScene } from "../scripts/automation-scenes.mjs";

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
  assert.ok(page.includes('href="automation-ideas.css?v=2"'));
  assert.ok(build.includes('"automation-ideas.css"'));
});

test("each idea links to an individual page with components and a described animation", async () => {
  const page = await readFile(new URL("../automations.html", import.meta.url), "utf8");
  const css = await readFile(new URL("../automation-detail.css", import.meta.url), "utf8");
  assert.equal(automationIdeas.length, 9);
  assert.equal(new Set(automationIdeas.map((idea) => idea.slug)).size, 9);
  for (const idea of automationIdeas) {
    assert.ok(page.includes(`href="idea-${idea.slug}.html"`), `missing ${idea.slug} link`);
    assert.equal(idea.steps.length, 3);
    assert.ok(idea.components.length >= 3);
    const detail = renderAutomationPage(idea);
    assert.match(detail, /class="flow-steps"/);
    assert.match(detail, /class="flow-caption"/);
    assert.match(detail, new RegExp(`class="scene scene-${idea.slug}"`));
    assert.match(detail, /role="img" aria-label="[^"]+"/);
    assert.match(detail, /href="automations.html"/);
    assert.match(detail, /href="index.html#contact"/);
    for (const [component] of idea.components) assert.ok(detail.includes(component));
  }
  assert.throws(() => renderAutomationScene("unknown"), /Missing animation scene/);
  for (const animation of ["walk-in", "light-on", "heat", "energy-rise", "door-opens", "drip", "press-button", "sunrise", "blind-lift", "water-spray", "washing", "alert-appear"]) {
    assert.ok(css.includes(animation), `missing animation ${animation}`);
  }
  assert.match(css, /@keyframes scene-timeline/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});
