import { copyFile, mkdir, readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { automationIdeas, renderAutomationPage } from "./automation-pages.mjs";

const root = new URL("../", import.meta.url);
const output = new URL("../dist/", import.meta.url);
const files = ["index.html", "automations.html", "protocols.html", "lighting.html", "comfort.html", "home-awareness.html", "routines.html", "platforms.html", "platform-homey.html", "platform-hubitat.html", "platform-openhab.html", "platform-smartthings.html", "platform-apple-home.html", "platform-google-home.html", "platform-loxone.html", "platform-control4.html", "platform-crestron.html", "platform-c-bus.html", "platform-knx.html", "styles.css", "connected-home.css", "automation-ideas.css", "automation-detail.css", "automation-detail.js", "navigation.js", "script.js", "favicon.svg", "home-interior.webp", "connected-home.webp", "smart-home-control.webp", "service-lighting.webp", "service-comfort.webp", "service-awareness.webp", "service-routines.webp", "idea-lighting.webp", "idea-comfort.webp", "idea-energy.webp", "idea-security.webp", "idea-safety.webp", "idea-routines.webp", "idea-shading.webp", "idea-garden.webp", "idea-alerts.webp", "_headers"];
const ideaPages = automationIdeas.map(({ slug }) => `idea-${slug}.html`);

await mkdir(output, { recursive: true });
const unexpected = (await readdir(output)).filter((name) => !files.includes(name) && !ideaPages.includes(name));
if (unexpected.length) {
  throw new Error(`Unexpected files in ${fileURLToPath(output)}: ${unexpected.join(", ")}. Remove them before building.`);
}

for (const file of files) {
  await copyFile(new URL(file, root), new URL(file, output));
}
for (const idea of automationIdeas) {
  await writeFile(new URL(`idea-${idea.slug}.html`, output), renderAutomationPage(idea));
}
console.log(`Built ${files.length + ideaPages.length} public files in dist/`);
