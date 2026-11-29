const json = (body, status = 200) => Response.json(body, {
  status,
  headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
});

const categories = new Set(["Lighting", "Comfort", "Energy", "Security", "Safety", "Routines", "Shading", "Garden", "Alerts"]);

export function onRequestGet({ env }) {
  if (!env.TURNSTILE_SITE_KEY) {
    console.error("TURNSTILE_SITE_KEY is not configured");
    return json({ error: "Contact form unavailable." }, 503);
  }
  return json({ siteKey: env.TURNSTILE_SITE_KEY });
}

export async function onRequestPost({ request, env }) {
  const required = ["TURNSTILE_SECRET_KEY", "CF_ACCOUNT_ID", "CF_EMAIL_API_TOKEN", "CONTACT_FROM", "CONTACT_TO"];
  const missing = required.filter((key) => !env[key]);
  if (missing.length) {
    console.error("Contact form server configuration is incomplete; missing:", missing.join(", "));
    return json({ error: "The contact form is currently unavailable. Please try again later." }, 503);
  }
  if (request.headers.get("Origin") !== new URL(request.url).origin) {
    return json({ error: "Invalid request origin." }, 403);
  }
  if (!request.headers.get("Content-Type")?.toLowerCase().startsWith("application/json")) {
    return json({ error: "Invalid request format." }, 415);
  }
  if (Number(request.headers.get("Content-Length")) > 16000) {
    return json({ error: "Your enquiry is too long." }, 413);
  }

  let data;
  try {
    const text = await request.text();
    if (text.length > 16000) return json({ error: "Your enquiry is too long." }, 413);
    data = JSON.parse(text);
  } catch {
    return json({ error: "Invalid request format." }, 400);
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return json({ error: "Invalid request format." }, 400);
  }
  const { name, email, message, token } = data;
  if (typeof name !== "string" || !name.trim() || name.length > 100 ||
      typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof message !== "string" || !message.trim() || message.length > 5000 ||
      typeof token !== "string" || !token || token.length > 2048) {
    return json({ error: "Please check your details and complete the verification." }, 400);
  }
  const selected = data.categories === undefined ? [] : data.categories;
  if (!Array.isArray(selected) || selected.length > categories.size ||
      selected.some((category) => typeof category !== "string" || !categories.has(category)) ||
      new Set(selected).size !== selected.length) {
    return json({ error: "Please check the selected automation categories." }, 400);
  }

  try {
    const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: env.TURNSTILE_SECRET_KEY, response: token, remoteip: request.headers.get("CF-Connecting-IP") }),
    });
    if (!verification.ok) {
      console.error("Turnstile verification service returned", verification.status);
      return json({ error: "Verification is temporarily unavailable. Please try again." }, 503);
    }
    const result = await verification.json();
    if (!result.success || result.action !== "contact" || result.hostname !== new URL(request.url).hostname) {
      return json({ error: "Verification failed. Please try again." }, 400);
    }

    const emailResponse = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(env.CF_ACCOUNT_ID)}/email/sending/send`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${env.CF_EMAIL_API_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: env.CONTACT_TO,
        subject: "New Auturgy website enquiry",
        text: `Name: ${name.trim()}\nEmail: ${email.trim()}\nAutomation interests: ${selected.length ? selected.join(", ") : "None selected"}\n\n${message.trim()}`,
      }),
    });
    const emailResult = await emailResponse.json();
    const accepted = [...(emailResult.result?.delivered || []), ...(emailResult.result?.queued || [])];
    if (!emailResponse.ok || !emailResult.success || !accepted.includes(env.CONTACT_TO)) {
      console.error("Cloudflare email delivery failed", emailResponse.status, emailResult.errors);
      return json({ error: "Your enquiry could not be sent. Please try again later." }, 502);
    }
    return json({ success: true });
  } catch (error) {
    console.error("Contact form service failed:", error);
    return json({ error: "Your enquiry could not be sent. Please try again later." }, 502);
  }
}
