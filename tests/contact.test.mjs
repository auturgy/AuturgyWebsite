import { test, after } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../functions/api/contact.js", import.meta.url), "utf8");
const { onRequestGet, onRequestPost } = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
const originalFetch = globalThis.fetch;
after(() => { globalThis.fetch = originalFetch; });

const env = {
  TURNSTILE_SITE_KEY: "public-key",
  TURNSTILE_SECRET_KEY: "secret-key",
  CF_ACCOUNT_ID: "account",
  CF_EMAIL_API_TOKEN: "api-token",
  CONTACT_FROM: "sender@example.test",
  CONTACT_TO: "recipient@example.test",
};

function request(data = { name: "Alex", email: "alex@example.test", message: "Please help", token: "verified-token" }, origin = "https://auturgy.com.au") {
  return new Request("https://auturgy.com.au/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify(data),
  });
}

test("configuration returns only the public key", async () => {
  const response = onRequestGet({ env });
  assert.deepEqual(await response.json(), { siteKey: "public-key" });
  assert.equal(onRequestGet({ env: {} }).status, 503);
});

test("verified enquiries are sent using server-side addresses", async () => {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    if (calls.length === 1) return Response.json({ success: true, action: "contact", hostname: "auturgy.com.au" });
    return Response.json({ success: true, result: { delivered: [], queued: [env.CONTACT_TO] } });
  };
  const response = await onRequestPost({ request: request(), env });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  assert.equal(calls.length, 2);
  const email = JSON.parse(calls[1].options.body);
  assert.equal(email.to, env.CONTACT_TO);
  assert.match(email.text, /Please help/);
  assert.match(email.text, /Automation interests: None selected/);
});

test("selected categories are included in the delivered enquiry", async () => {
  let email;
  globalThis.fetch = async (url, options) => {
    if (url.includes("siteverify")) return Response.json({ success: true, action: "contact", hostname: "auturgy.com.au" });
    email = JSON.parse(options.body);
    return Response.json({ success: true, result: { delivered: [env.CONTACT_TO] } });
  };
  const response = await onRequestPost({
    request: request({ name: "Alex", email: "alex@example.test", message: "Please help", token: "verified-token", categories: ["Lighting", "Energy"] }),
    env,
  });
  assert.equal(response.status, 200);
  assert.match(email.text, /Automation interests: Lighting, Energy/);
});

test("invalid category selections are rejected before verification", async () => {
  globalThis.fetch = async () => { throw new Error("unexpected fetch"); };
  for (const categories of [["Other"], ["Lighting", "Lighting"], "Lighting", [null]]) {
    const response = await onRequestPost({
      request: request({ name: "Alex", email: "alex@example.test", message: "Please help", token: "verified-token", categories }),
      env,
    });
    assert.equal(response.status, 400);
  }
});

test("invalid verification never sends email", async () => {
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return Response.json({ success: false });
  };
  const response = await onRequestPost({ request: request(), env });
  assert.equal(response.status, 400);
  assert.equal(calls, 1);
});

test("verification must match the hostname and action", async () => {
  globalThis.fetch = async () => Response.json({ success: true, action: "contact", hostname: "other.example" });
  assert.equal((await onRequestPost({ request: request(), env })).status, 400);
  globalThis.fetch = async () => Response.json({ success: true, action: "other", hostname: "auturgy.com.au" });
  assert.equal((await onRequestPost({ request: request(), env })).status, 400);
});

test("foreign origins and invalid input are rejected before verification", async () => {
  globalThis.fetch = async () => { throw new Error("unexpected fetch"); };
  assert.equal((await onRequestPost({ request: request(undefined, "https://other.example"), env })).status, 403);
  assert.equal((await onRequestPost({ request: request({ name: "", email: "bad", message: "", token: "" }), env })).status, 400);
});

test("incomplete server configuration reports missing names without exposing values", async () => {
  const originalError = console.error;
  const logs = [];
  console.error = (...args) => logs.push(args.join(" "));
  try {
    const response = await onRequestPost({ request: request(), env: { ...env, CONTACT_TO: "" } });
    assert.equal(response.status, 503);
    assert.match(logs[0], /CONTACT_TO/);
    assert.doesNotMatch(logs[0], /secret-key|api-token|sender@example\.test/);
  } finally {
    console.error = originalError;
  }
});

test("suppressed or failed deliveries are not reported as success", async () => {
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    if (calls === 1) return Response.json({ success: true, action: "contact", hostname: "auturgy.com.au" });
    return Response.json({ success: true, result: { delivered: [], queued: [], suppressed_recipients: [env.CONTACT_TO] } });
  };
  assert.equal((await onRequestPost({ request: request(), env })).status, 502);
});
