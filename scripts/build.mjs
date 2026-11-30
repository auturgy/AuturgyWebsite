import { copyFile, mkdir, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const output = new URL("../dist/", import.meta.url);
const files = ["index.html", "automations.html", "protocols.html", "lighting.html", "comfort.html", "home-awareness.html", "routines.html", "platforms.html", "platform-homey.html", "platform-hubitat.html", "platform-openhab.html", "platform-smartthings.html", "platform-apple-home.html", "platform-google-home.html", "platform-loxone.html", "platform-control4.html", "platform-crestron.html", "platform-c-bus.html", "platform-knx.html", "styles.css", "connected-home.css", "automation-ideas.css", "navigation.js", "script.js", "favicon.svg", "home-interior.webp", "connected-home.webp", "smart-home-control.webp", "service-lighting.webp", "service-comfort.webp", "service-awareness.webp", "service-routines.webp", "idea-lighting.webp", "idea-comfort.webp", "idea-energy.webp", "idea-security.webp", "idea-safety.webp", "idea-routines.webp", "idea-shading.webp", "idea-garden.webp", "idea-alerts.webp", "_headers"];

await mkdir(output, { recursive: true });
const unexpected = (await readdir(output)).filter((name) => !files.includes(name));
if (unexpected.length) {
  throw new Error(`Unexpected files in ${fileURLToPath(output)}: ${unexpected.join(", ")}. Remove them before building.`);
}

for (const file of files) {
  await copyFile(new URL(file, root), new URL(file, output));
}
console.log(`Built ${files.length} public files in dist/`);
