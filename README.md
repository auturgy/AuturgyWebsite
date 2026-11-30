# Auturgy website

A static website with a Cloudflare Pages Function for contact enquiries.

## Licence

This project is licensed under the GNU General Public License, version 3 or (at your option) any later version. See [LICENSE](LICENSE) for the version 3 licence text. Cloudflare services are subject to their own terms.

## Deployment: GitHub and Cloudflare Pages

This guide deploys the site from GitHub using Cloudflare Pages Git integration. Cloudflare hosts the site and runs the contact function; GitHub stores the source and runs checks. Dashboard labels can change; links below point to Cloudflare's current documentation.

### 1. Prerequisites

- A GitHub account and permission to create a repository.
- A Cloudflare account and control of `auturgy.com.au` at its domain registrar.
- Cloudflare DNS for the sender domain: it is required by Cloudflare Email Sending. For the apex website domain, Cloudflare Pages also requires the domain to be a zone on the same account as the Pages project.
- A mailbox you can access to receive enquiries and, if required by your plan, verify as a destination.
- Node.js 22 or later, Git, and a means of authenticating to GitHub.

Cloudflare features, limits and pricing depend on the account and plan; check them before enabling services. This setup sends form data to Cloudflare for verification and delivery. A recipient mailbox provider may also process delivered enquiries.

### 2. Create and push a GitHub repository

1. Run the existing tests and build from the project directory:

   ```sh
   npm test
   npm run build
   ```

   The tests use mocked Cloudflare responses and do not send enquiries. The build copies only the public assets and `_headers` to `dist`. If that directory contains unexpected files, the build fails rather than publishing them.

   Automation detail pages are generated in `dist` from `scripts/automation-pages.mjs`. Their cartoon scenes are defined in `scripts/automation-scenes.mjs` and animated by `automation-detail.css`. After changing these files, run the build before previewing links from the automation ideas page. The scenes respect reduced-motion preferences and have text descriptions.

2. Create an empty repository on GitHub (do not initialise it with a README or licence, as this project already contains them). Choose its visibility according to your needs and GPL obligations.
3. If this directory is not already a Git repository, initialise it and make the first commit. Review the files first and do not add credentials, `.env` or `.dev.vars` files.

   ```sh
   git init -b main
   git status --short
   git add .
   git diff --cached --stat
   git commit -m "Initial website"
   ```

4. Add the repository's URL, then push:

   ```sh
   git remote add origin <YOUR_GITHUB_REPOSITORY_URL>
   git push -u origin main
   ```

   Replace the placeholder with your own HTTPS or SSH URL; use the corresponding GitHub authentication method. If the repository or remote already exists, use its existing configuration rather than reinitialising it. GitHub Actions runs tests and the build on pushes and pull requests.

### 3. Connect Cloudflare Pages

1. In the [Cloudflare dashboard](https://dash.cloudflare.com/), open **Workers & Pages**, choose to create an application, then select **Pages** and **Import an existing Git repository**. Authenticate to GitHub and authorise access to the repository.
2. Select the repository and configure:

   | Setting | Value |
   | --- | --- |
   | Production branch | `main` (or your chosen production branch) |
   | Framework preset | None |
   | Root directory | Repository root |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Build environment variable | `NODE_VERSION` = `22` |

3. Save and deploy. Cloudflare supplies a `pages.dev` address. The site should load, but the contact form will be unavailable until the following configuration is complete.
4. Keep `functions/` at the repository root: Cloudflare automatically deploys it as Pages Functions separately from `dist`. Dashboard drag-and-drop upload does **not** deploy these functions. GitHub Pages alone cannot run them.
5. Review **Settings > Build > Branch control**. Pushes to the production branch deploy the live site; other branches may deploy previews. Disable or restrict previews if not needed, and do not give production secrets to untrusted preview code.

See [Cloudflare's Git integration guide](https://developers.cloudflare.com/pages/get-started/git-integration/).

### 4. Set up the domain and HTTPS

1. Add `auturgy.com.au` as a zone in the same Cloudflare account. At your registrar, change the domain's nameservers to those assigned by Cloudflare and wait for the zone to become active. **Before changing nameservers**, check that all existing DNS records, particularly mail records, have been copied correctly; changing nameservers can interrupt existing services.
2. In the Pages project, open **Custom domains > Set up a domain**, add `auturgy.com.au`, and follow the prompts. Wait until Cloudflare reports the domain and certificate as active.
3. If you also want `www.auturgy.com.au`, add it separately as a custom domain and follow Cloudflare's DNS instructions. Configure any desired redirect separately; this project does not automatically redirect between hostnames.
4. Confirm the site opens over HTTPS on each intended hostname. See [Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/).

### 5. Create a Turnstile widget

1. In Cloudflare, open **Turnstile**, create a widget and choose the managed widget mode.
2. Add the hostnames on which the form will run, such as `auturgy.com.au` and, if needed, your project's `pages.dev` hostname. Add hostnames only, not URL schemes or paths. Adding a hostname also permits its subdomains; use the narrowest hostnames suitable for your deployment. For previews, check that the actual preview hostname is permitted. See [hostname management](https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/).
3. Save the **site key** and **secret key** for the next steps. The site key is public; the secret key must stay private. Use production keys for production, not Cloudflare's test keys.

The function validates Turnstile server-side and requires the `contact` action and the hostname of the request to match. Do not disable hostname validation in the widget.

### 6. Enable Cloudflare Email Sending

1. In the Cloudflare dashboard, go to **Compute > Email Service > Email Sending** and select **Onboard Domain**. Choose a domain using Cloudflare DNS and follow the prompts. Review the DNS records Cloudflare proposes, especially if the domain already has email services, and wait for onboarding and DNS to complete.
2. Choose a sender address on that onboarded domain for `CONTACT_FROM`. This is a sending identity, not necessarily a mailbox. Ensure it meets Cloudflare's sender requirements.
3. Add and verify the actual receiving mailbox as a [destination address](https://developers.cloudflare.com/email-service/configuration/destination-addresses/) if your plan requires it. On the Workers Free plan, sending is limited to verified destinations. `CONTACT_TO` must be a single destination address.
4. Find your [Cloudflare account ID](https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/). Create a scoped [Cloudflare API token](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/) with **Email Sending: Edit** permission for the relevant account. Limit its scope and lifetime where possible and keep the token private.

See [Cloudflare's Email Sending setup guide](https://developers.cloudflare.com/email-service/get-started/send-emails/). This project uses its REST API; no email binding is required.

### 7. Configure Pages variables and secrets

In the Pages project, open **Settings > Variables and Secrets** (or the equivalent environment-variable settings) and configure the **Production** environment. Set the following names exactly; values must not include surrounding quotation marks:

| Name | Value | Handling |
| --- | --- | --- |
| `TURNSTILE_SITE_KEY` | Widget site key | Plain variable; exposed to visitors |
| `TURNSTILE_SECRET_KEY` | Matching widget secret key | Secret |
| `CF_ACCOUNT_ID` | Cloudflare account ID | Server-side variable |
| `CF_EMAIL_API_TOKEN` | Scoped Email Sending API token | Secret |
| `CONTACT_FROM` | Approved sender address | Secret |
| `CONTACT_TO` | Receiving address | Secret |

Store secrets in Cloudflare's encrypted secret fields, not in GitHub, source files, build output or logs. Configure **Preview** separately only if previews need a working form; use separate credentials and destination where feasible. Redeploy after changing variables so the function receives the new configuration.

### 8. Verify before launch

1. Visit each intended HTTPS hostname in a browser. Check the layout, navigation and contact form. Complete Turnstile and send a test enquiry with some optional automation categories selected; confirm that the message and selections reach the intended mailbox and check spam if necessary. The function treats a queued message as accepted, so check the mailbox rather than relying solely on the on-screen success message. The visitor's email is included in the message body; it is not automatically set as the reply-to address.
2. Check that the function is deployed: opening `https://auturgy.com.au/api/contact` should return JSON containing the **public** site key, not an HTML page or a 503. Never publish or share the secret key.
3. Confirm an unverified submission is rejected without sending an email:

   ```sh
   curl -i https://auturgy.com.au/api/contact \
     -H 'Origin: https://auturgy.com.au' \
     -H 'Content-Type: application/json' \
     --data '{"name":"Test","email":"test@example.invalid","message":"Verification test","token":"invalid"}'
   ```

   A configured deployment should respond with HTTP 400, not success. Replace both hostnames together if testing another domain.
4. Inspect the static page headers with `curl -I https://auturgy.com.au/`: check Content Security Policy, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` and HSTS. `_headers` applies to static assets, not Pages Function responses; the function sets its own cache and content-type headers.
5. Use browser developer tools to inspect network requests: the site's own assets and form endpoint should use the site origin; Turnstile requests go to Cloudflare. Home Assistant links open its external website in a new tab when selected. Do not enable injected analytics or other third-party assets if the site must remain self-contained.
6. Configure appropriate Cloudflare rate limiting or other abuse controls for `/api/contact`: Turnstile is not a substitute for rate limiting. Check how those controls interact with valid submissions. Review privacy notices, mailbox access and retention before launch.

### Troubleshooting and updates

- **Form unavailable or `/api/contact` returns 503:** check the Pages deployment, runtime variable names, environment and redeployment. A plain static server or opening `index.html` directly does not run Pages Functions.
- **Verification fails or the widget does not load:** check that the real hostname is allowed, production site and secret keys match, and the deployed CSP permits Cloudflare Turnstile. Preview deployments need their own permitted hostnames and settings.
- **Enquiry cannot be sent:** check Email Sending domain onboarding and DNS, token permissions, sender eligibility, destination verification and account limits. Review the function's Cloudflare logs without exposing credentials or enquiry contents.
- **Headers missing:** check that `_headers` is present in `dist` and that the request is for a static asset, not a function response.
- **Publishing changes:** run `npm test` and `npm run build`, commit and push. Check the GitHub Actions result and Cloudflare deployment status, then repeat the relevant live checks. Cloudflare Git integration deploys independently of GitHub Actions; a passing Actions check alone is not a deployment gate.
