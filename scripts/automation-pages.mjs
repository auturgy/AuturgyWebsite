import { renderAutomationScene } from "./automation-scenes.mjs";

export const automationIdeas = [
  {
    slug: "lighting", category: "Lighting", title: "Light for the moment",
    intro: "Bring on a gentle light when someone enters a room after dark, then turn it off after the room has been quiet.",
    steps: ["Motion is detected", "Check it is dark", "Turn on the light"],
    explanation: "After sunset, a motion sensor detects movement. Home Assistant checks the time and switches on a compatible light. When no motion has been detected for a chosen delay, a separate automation can turn it off.",
    components: [
      ["Controller", "A Home Assistant installation, such as a small computer or dedicated appliance, running continuously."],
      ["Motion sensor", "A compatible PIR motion sensor; a battery-powered Zigbee model also needs a Zigbee coordinator and suitable mesh coverage."],
      ["Light and control", "A compatible smart bulb, or a suitable smart switch or dimmer and a light it can control. Check dimmer and lamp compatibility."],
      ["Connectivity", "A reliable network and, where needed, a compatible radio adapter or manufacturer bridge. Home Assistant's sun integration supplies sunset times."],
    ],
    note: "A motion sensor detects movement, not necessarily everyone sitting still. Choose the timeout carefully and retain a manual control. Fixed electrical work must be carried out by an appropriately licensed electrician.",
  },
  {
    slug: "comfort", category: "Comfort", title: "A comfortable home",
    intro: "Adjust a compatible heater when a room is cool, while allowing the household to remain in control.",
    steps: ["Room is cool", "Check the schedule", "Adjust heating"],
    explanation: "A temperature sensor reports a reading below the chosen setpoint. During the heating schedule, Home Assistant asks a compatible climate controller to heat the room; when the setpoint is reached, the controller regulates the equipment.",
    components: [
      ["Controller", "An always-on Home Assistant installation with an automation and a configured temperature setpoint."],
      ["Temperature sensor", "A compatible room sensor, or the sensor already exposed by a supported thermostat."],
      ["Climate equipment", "A heater or air conditioner with a supported thermostat, manufacturer integration or compatible control interface; available commands vary by model."],
      ["Connectivity", "The required network, radio adapter or manufacturer bridge for the sensor and climate controller; some integrations depend on a vendor cloud."],
    ],
    note: "Use the equipment's own thermostat and safety protections. Do not bypass interlocks or cycle equipment in ways the manufacturer prohibits; electrical or HVAC work needs appropriately licensed trades.",
  },
  {
    slug: "energy", category: "Energy", title: "Make energy visible",
    intro: "See electricity use and receive a useful alert when consumption stays above a chosen level.",
    steps: ["Meter reads power", "Check the threshold", "Notify the household"],
    explanation: "A compatible electricity monitor reports power to Home Assistant. If usage stays above a chosen threshold for a set period, an automation sends a notification; a dashboard can also display historical readings.",
    components: [
      ["Controller", "A Home Assistant installation with a configured dashboard and automation."],
      ["Electricity monitor", "A compatible whole-home meter or power-monitoring device that provides live power readings; availability depends on the meter and integration."],
      ["Notification device", "A phone with the Home Assistant app and notifications enabled, or another supported notification service."],
      ["Connectivity", "A supported local or cloud integration and any required gateway. A monitor fitted inside the switchboard needs a licensed electrician."],
    ],
    note: "Meter readings and tariff information are not necessarily billing-grade. Notifications can be delayed by power, network or service outages; do not use them as electrical protection.",
  },
  {
    slug: "security", category: "Security", title: "Keep an eye on home",
    intro: "Get a reminder if a monitored door remains open when the household is away.",
    steps: ["Door stays open", "Check away mode", "Send a reminder"],
    explanation: "A contact sensor reports that a door has been open for a chosen delay. If the household has selected away mode, Home Assistant sends a reminder to a phone.",
    components: [
      ["Controller", "An always-on Home Assistant installation with an away-mode helper and a timed automation."],
      ["Door contact sensor", "A compatible magnetic contact sensor, correctly fitted to the door and frame, with a radio coordinator or bridge if needed."],
      ["Away control", "A dashboard button, supported presence detection or another reliable way to set and clear away mode."],
      ["Notifications", "A configured Home Assistant mobile app or other supported notification service, plus working network and internet access where needed."],
    ],
    note: "This reminder is not a monitored alarm or a substitute for certified security equipment. Presence detection, batteries, power and connectivity can fail; alerts are not guaranteed.",
  },
  {
    slug: "safety", category: "Safety", title: "Know when something needs attention",
    intro: "Receive a supplementary notification when a compatible sensor detects a water leak.",
    steps: ["Water is detected", "Sensor reports it", "Send an alert"],
    explanation: "A leak sensor placed where water would collect reports a wet state. Home Assistant receives that event and sends a notification to a configured phone.",
    components: [
      ["Controller", "An always-on Home Assistant installation with a notification automation."],
      ["Leak sensor", "A compatible water-leak sensor placed in an accessible low point near a potential leak; test it and maintain its battery."],
      ["Radio or bridge", "A suitable coordinator or manufacturer bridge and reliable coverage for the sensor's protocol, if required."],
      ["Notification device", "A phone with the Home Assistant app and notifications enabled, or another supported notification service."],
    ],
    note: "This is supplementary monitoring, not a substitute for certified smoke alarms, safety equipment, professional monitoring or emergency services. Sensor placement, batteries, connectivity and power affect alerts.",
  },
  {
    slug: "routines", category: "Routines", title: "Routines that flow",
    intro: "Press a button to set a morning scene with compatible lighting and climate controls.",
    steps: ["Press morning", "Run the scene", "Lights and climate adjust"],
    explanation: "A household member presses a dashboard button. Home Assistant runs a scene that turns on selected lights and requests a comfortable setpoint from a supported climate device.",
    components: [
      ["Controller", "An always-on Home Assistant installation with the relevant device integrations and a configured scene."],
      ["Scene control", "A dashboard on a phone or tablet, or a compatible physical button connected through its required bridge or radio."],
      ["Lights", "Compatible bulbs, switches or dimmers whose desired settings can be controlled by Home Assistant."],
      ["Climate device", "A supported thermostat or air conditioner integration that exposes the desired setpoint or mode."],
    ],
    note: "The actions and available settings depend on each device. Keep familiar manual controls and ensure climate equipment retains its own safety protections.",
  },
  {
    slug: "shading", category: "Shading", title: "Blinds and shades",
    intro: "Open a compatible blind in the morning, with a manual override available.",
    steps: ["Morning arrives", "Check the schedule", "Open the blind"],
    explanation: "At a configured morning time, Home Assistant checks that automatic shading is enabled and asks the blind controller to open the shade. The schedule can alternatively use the sun integration to follow sunrise.",
    components: [
      ["Controller", "A Home Assistant installation with a morning schedule and a manual enable/disable control. Its sun integration can provide sunrise times."],
      ["Motorised blind", "A motor and controller supported by Home Assistant, with properly configured travel limits and a suitable power supply."],
      ["Connectivity", "Any required bridge or radio coordinator for the blind, plus a manual wall control where appropriate."],
    ],
    note: "Use motors and blinds with appropriate obstruction protection and manufacturer-approved installation. Fixed electrical work must be completed by an appropriately licensed electrician.",
  },
  {
    slug: "garden", category: "Garden", title: "Outside, taken care of",
    intro: "Run a short scheduled watering cycle only when a compatible moisture sensor indicates the soil is dry.",
    steps: ["Schedule starts", "Check soil moisture", "Water then stop"],
    explanation: "At the selected time, Home Assistant checks the soil sensor. If the reading is valid and below the chosen threshold, it turns on a compatible irrigation controller for a limited duration, then sends an off command.",
    components: [
      ["Controller", "A Home Assistant installation with a schedule, a dry-soil threshold and a defined maximum watering duration."],
      ["Soil sensor", "A compatible moisture sensor suitable for outdoor use and positioned where its readings represent the plants."],
      ["Irrigation controller", "A compatible irrigation controller and correctly rated valve, water supply and backflow protection appropriate to the installation."],
      ["Connectivity", "Suitable outdoor wireless coverage and any required bridge. A controller with its own maximum run-time is preferable if the network fails."],
    ],
    note: "Respect local water restrictions and use a controller with an independent timeout or fail-safe; a lost connection can prevent a remote off command. Use qualified trades where required.",
  },
  {
    slug: "alerts", category: "Alerts", title: "A timely reminder",
    intro: "Receive a message when a washing machine's power use indicates the cycle has finished.",
    steps: ["Cycle uses power", "Power stays low", "Send a reminder"],
    explanation: "A power-monitoring plug reports that the machine has been running. Once power remains below a chosen threshold for a delay, Home Assistant sends a notification. Require a prior running state to avoid false finish alerts.",
    components: [
      ["Controller", "A Home Assistant installation with an automation that tracks running and finished states."],
      ["Power monitor", "An Australian-approved power-monitoring plug or supported energy meter rated for the appliance's voltage and maximum load."],
      ["Notification device", "A phone with the Home Assistant app and notifications enabled, or another supported notification service."],
      ["Connectivity", "A supported local or cloud integration and any radio coordinator or bridge required by the meter."],
    ],
    note: "Check appliance and plug manufacturer instructions and electrical ratings; do not use an unsuitable smart plug. Thresholds vary by machine, and network or power failures can prevent notifications.",
  },
];

const escape = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const formatText = (value) => escape(value).replaceAll("Home Assistant", '<a class="inline-link" href="https://www.home-assistant.io/" target="_blank" rel="noopener noreferrer">Home Assistant<span class="sr-only"> (opens in a new tab)</span></a>');

export function renderAutomationPage(idea) {
  const { slug, category, title, intro, steps, explanation, components, note } = idea;
  const imageHeight = ["energy", "security", "routines"].includes(slug) ? 450 : 533;
  const stepMarkup = steps.map((step, index) => `<li class="flow-step flow-step-${index + 1}"><span class="flow-number">0${index + 1}</span><strong>${escape(step)}</strong></li>`).join("\n            ");
  const componentMarkup = components.map(([name, description]) => `<article class="idea-card"><h3>${escape(name)}</h3><p>${formatText(description)}</p></article>`).join("\n            ");
  return `<!doctype html>
<html lang="en-AU">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="${escape(intro)}">
    <meta name="theme-color" content="#f5f8fb">
    <title>${escape(title)} | Auturgy</title>
    <link rel="icon" href="favicon.svg?v=2" type="image/svg+xml">
    <link rel="stylesheet" href="styles.css?v=9">
    <link rel="stylesheet" href="automation-detail.css?v=2">
    <script src="navigation.js" defer></script>
    <script src="automation-detail.js" defer></script>
  </head>
  <body>
    <header class="site-header"><div class="container header-inner">
      <a class="brand" href="index.html#top" aria-label="Auturgy home"><img class="brand-mark" src="favicon.svg?v=2" alt="" width="40" height="40"><span>auturgy<span class="brand-dot">.</span></span></a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav"><span class="sr-only">Toggle navigation</span><span></span><span></span></button>
      <nav class="navigation" id="primary-nav" aria-label="Main navigation"><a href="index.html#services">What we do</a><a href="automations.html" aria-current="page">Automation ideas</a><a href="protocols.html">Technology</a><a href="index.html#approach">Our approach</a><a href="index.html#faq">FAQs</a><a class="button button-small button-dark" href="index.html#contact">Let's talk <span aria-hidden="true">↗</span></a></nav>
    </div></header>
    <main id="top">
      <section class="ideas-hero"><div class="container ideas-hero-grid">
        <div><p class="eyebrow"><span class="status-dot"></span> AUTOMATION IDEA / ${escape(category.toUpperCase())}</p><h1>${escape(title)}<span class="brand-dot">.</span></h1>
          <p class="ideas-intro">${escape(intro)}</p><a class="button button-dark" href="index.html#contact">Discuss this idea <span aria-hidden="true">↗</span></a><p class="detail-back"><a class="text-link" href="automations.html">← All automation ideas</a></p>
        </div>
        <img class="detail-image" src="idea-${escape(slug)}.webp" width="800" height="${imageHeight}" alt="" fetchpriority="high">
      </div></section>
      <section class="section"><div class="container">
        <div class="section-heading"><div><p class="eyebrow">HOW IT WORKS</p><h2>One possible<br><em>sequence.</em></h2></div><p>${formatText(explanation)}</p></div>
        <figure class="flow-demo"><figcaption>A cartoon demonstration of this example. Press play to see the automation in action.</figcaption>
          <button class="flow-play" type="button">Play animation <span aria-hidden="true">▶</span></button><span class="flow-status" role="status" aria-live="polite"></span>
          ${renderAutomationScene(slug)}
          <ol class="flow-steps">
            ${stepMarkup}
          </ol>
          <p class="flow-caption">${formatText(explanation)}</p>
        </figure>
      </div></section>
      <section class="section detail-components"><div class="container">
        <div class="section-heading"><div><p class="eyebrow">WHAT YOU NEED</p><h2>The building<br><em>blocks.</em></h2></div><p>These are practical starting points, not a fixed shopping list. The exact products and integrations depend on your home.</p></div>
        <div class="ideas-grid">
            ${componentMarkup}
        </div>
        <p class="ideas-note">${formatText(note)}</p>
        <p class="ideas-note">Examples use <a class="inline-link" href="https://www.home-assistant.io/" target="_blank" rel="noopener noreferrer">Home Assistant<span class="sr-only"> (opens in a new tab)</span></a>. Confirm device compatibility, radio coverage and local or cloud requirements before purchasing.</p>
      </div></section>
      <section class="contact"><div class="container ideas-contact"><p class="eyebrow"><span class="status-dot"></span> MAKE IT YOURS</p><h2>Let's make it<br><em>work for you.</em></h2><p>Tell us about your home and what you'd like to simplify.</p><a class="button button-light" href="index.html#contact">Start a conversation <span aria-hidden="true">↗</span></a></div></section>
    </main>
    <footer class="footer"><div class="container footer-inner"><a class="brand" href="index.html#top" aria-label="Auturgy home"><img class="brand-mark" src="favicon.svg?v=2" alt="" width="40" height="40"><span>auturgy<span class="brand-dot">.</span></span></a><p>Thoughtful automation for everyday living.</p><div><span>© <span id="year">2026</span> Auturgy</span><a href="automations.html">Automation ideas ↑</a></div></div><div class="container footer-disclaimer">Auturgy is an independent home automation service and is not affiliated with <a class="inline-link" href="https://www.home-assistant.io/" target="_blank" rel="noopener noreferrer">Home Assistant<span class="sr-only"> (opens in a new tab)</span></a>.</div></footer>
  </body>
</html>
`;
}
