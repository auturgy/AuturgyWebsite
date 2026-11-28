---
name: turnstile-spin
description: 'Set up, verify, or troubleshoot Cloudflare Turnstile and its server-side Siteverify integration, including existing Spin widgets.'
---

# Cloudflare Turnstile setup

1. Inspect the existing frontend, protected backend route, and secret configuration before proposing changes. For an existing widget, reuse it; do not create a replacement.
2. Consult the current [Cloudflare Turnstile Spin instructions](https://developers.cloudflare.com/turnstile/spin/prompt.md) and official Turnstile documentation. Confirm the intended hostnames, protected actions, and secret destination with the user before changing settings.
3. Keep secrets out of chat, logs, source control, and public responses. Use the existing platform's secret manager. Never retrieve or overwrite a secret without explicit approval.
4. Render the widget on the chosen form. Validate its token on the server with Cloudflare Siteverify before running the existing handler. Reject failed verification, unexpected actions, and hostnames not approved for that deployment.
5. Test the actual deployed flow with a fresh token and verify that replay is rejected. If credentials, infrastructure, or permission are unavailable, explain what remains unverified rather than claiming success.
