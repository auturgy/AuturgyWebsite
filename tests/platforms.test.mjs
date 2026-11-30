import { readFile, access } from "node:fs/promises";
import { test } from "node:test";
import assert from "node:assert/strict";

const alternatives = [
  "homey", "hubitat", "openhab", "smartthings", "apple-home", "google-home",
  "loxone", "control4", "crestron", "c-bus", "knx",
];
const root = new URL("../", import.meta.url);
const read = (file) => readFile(new URL(file, root), "utf8");

test("the platform guide links to every alternative and the contact form", async () => {
  const guide = await read("platforms.html");
  assert.match(guide, /href="index\.html#contact"/);
  assert.match(guide, /href="https:\/\/www\.home-assistant\.io\/"/);
  for (const alternative of alternatives) {
    assert.ok(guide.includes(`href="platform-${alternative}.html"`), alternative);
  }
});

test("alternative pages are deployable and link back to the guide", async () => {
  const build = await read("scripts/build.mjs");
  for (const alternative of alternatives) {
    const file = `platform-${alternative}.html`;
    await access(new URL(file, root));
    const page = await read(file);
    assert.ok(build.includes(`"${file}"`), `${file} missing from build`);
    assert.match(page, /href="platforms\.html/);
    assert.match(page, /href="index\.html#contact"/);
    assert.match(page, /href="https:\/\/www\.home-assistant\.io\/" target="_blank" rel="noopener noreferrer"/);
  }
  assert.ok(build.includes('"platforms.html"'), "guide missing from build");
});
