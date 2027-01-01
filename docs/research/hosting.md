---
checked: 2027-01-01
look_by: 2027-07-01
decides:
  - cloudflare.config.ts
  - public/_headers
  - public/404.html
  - .github/workflows/deploy.yml
  - .github/workflows/e2e.yml
  - package.json
  - pnpm-workspace.yaml
watches: cf, wrangler
---

# Hosting the site on its own domain for nothing beyond the domain fee

Read on 2027-01-01, without signing in to Cloudflare. The first deploy followed the same evening, by hand, and what it settled is marked "deployed". "Ran" marks what was tried here that day, with `cf` 1.4.0.
"Judgment" marks my own conclusion. UNVERIFIED marks a claim I could not confirm at a primary source.
The owner chose the recommendation on 2027-01-01. The addresses are in [domain-layout.md](domain-layout.md).

## Answer in brief

- **Recommended: an assets-only Cloudflare Worker on the Free plan**, deployed from GitHub Actions with the `cf` CLI. The same setup works for a second site from a private repository.
- **$0 beyond the domain holds for traffic, attacks included.** Static requests are "free and unlimited", bandwidth is not charged, and DDoS protection is unmetered on every plan. At the daily limits that a Worker can reach, the documented result is an error or dropped logs, not a bill.
- **No page promises it outright, and there is no account-wide spending cap.** A bill needs someone to subscribe to a paid product: the owner by mistake, or an intruder.
- **The strongest control is to have no payment method on file.** Cloudflare lets you remove it when nothing paid is active and no renewal is due within 24 hours. Renew the domain for several years first, because auto-renewal needs a card. While a card is there, two-factor authentication is what stands between an intruder and a bill.
- **Strongest argument against (judgment):** Cloudflare would hold the domain, DNS and hosting in one login, and may end a free service at its "sole discretion". One stolen session reaches all three. The site is a folder of static files and easy to move; losing the domain would be the real damage.
- **What would change this:** server code, large video files, a second maintainer, or Cloudflare charging for static requests.

## Setup checklist

### The owner, in the Cloudflare dashboard

1. Two-factor authentication with two security keys (a built-in one such as Touch ID counts), and backup codes stored offline ([docs](https://developers.cloudflare.com/fundamentals/user-profiles/2fa/)). Protect the sign-in mailbox and the GitHub account equally.
2. Billing: check that **Subscriptions** is empty and the zone is on Free. To go without a card, renew for the years wanted (up to 10), then remove the payment method. Keep the receipt: account recovery can ask for the last payment.
3. Registrar: confirm the domain is locked (the default), then **Configuration > Enable DNSSEC** (not the default).
4. Turn **off** Email Address Obfuscation. Check that Rocket Loader, Bot Fight Mode and Web Analytics are off. Section 5 says why.
5. Turn **on** Always Use HTTPS.
6. Add the no-mail DNS records of section 3, and the records and the redirect rule of section 7.
7. After the first deploy: create the deploy token of section 4. On GitHub, make the environment that holds it, and the ruleset.
8. Never click: Workers Paid, R2, Argo, Cache Reserve, Load Balancing, Images, Stream, Log Explorer, Advanced Certificate Manager, a zone plan upgrade.

### The repository

1. `cf` as an exactly pinned `devDependency`, with `allowBuilds: { workerd: false }` in `pnpm-workspace.yaml`.
2. `cloudflare.config.ts` (section 4), `public/_headers` (section 6) and a small `public/404.html`.
3. `.github/workflows/deploy.yml` (section 4). `ci.yml` belongs to the template and stays as it is.
4. `og:url` and the canonical link in `index.html`, and the publication status in `README.md`.

### The first deploy, once, from the owner's machine

`cf auth login`, `cf deploy ./dist --dry-run`, `cf deploy ./dist`. This creates the Worker and attaches the domain, so CI never needs the right to do either. Then `cf auth logout`. Compare the HTML the domain serves with `dist/index.html`.

## 1. What can cost money

| Item                  | On the Free plan                                                                                                                                                                                                                                                                                      | Bill?            |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| Static asset requests | "Requests to static assets are free and unlimited." ([billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), 2026-11-12)                                                                                                                                         | No               |
| Storage of assets     | "There is no additional cost for storing Assets." (same page)                                                                                                                                                                                                                                         | No               |
| Bandwidth             | "Included in all plans. Cloudflare does not charge for bandwidth." ([how charges accrue](https://developers.cloudflare.com/billing/understand/how-charges-accrue/), 2026-12-14)                                                                                                                       | No               |
| DNS queries, TLS      | "Included in all plans" (same page)                                                                                                                                                                                                                                                                   | No               |
| DDoS traffic          | "Standard, unmetered DDoS protection (layers 3-7)": Free, yes ([DDoS](https://developers.cloudflare.com/ddos-protection/), 2026-12-02)                                                                                                                                                                | No               |
| Script invocations    | None here. Over 100,000 a day, "Cloudflare returns **Error 1027**" ([limits](https://developers.cloudflare.com/workers/platform/limits/), 2026-12-22)                                                                                                                                                 | No, an error     |
| Logs                  | Requests served by static assets "do not generate Worker logs" ([logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/)). Over the Free allowance, "Cloudflare stops ingesting new data" ([pricing](https://developers.cloudflare.com/observability/pricing/), 2026-12-14) | No               |
| Workers Builds        | 3,000 minutes a month; an overage price is listed only for paid plans ([limits](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/), 2026-10-28). Not used here                                                                                                               | No               |
| Certificate           | For a Custom Domain "no separate Advanced Certificate Manager subscription is required" ([docs](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/), 2026-12-22)                                                                                                         | No               |
| GitHub Actions        | Free "In public repositories". A private one has $12 a month included; with no valid payment method "usage is blocked" after that ([GitHub](https://docs.github.com/en/billing/concepts/product-billing/github-actions))                                                                              | Only with a card |
| Domain renewal        | "You only pay what is charged by registries and ICANN" ([Registrar](https://developers.cloudflare.com/registrar/), 2026-04-24)                                                                                                                                                                        | **Yes, yearly**  |

**One setting reverses the first row.** With Workers Caching on, "every request to your Worker is charged at the standard Workers request rate, including requests that are normally free" ([cache](https://developers.cloudflare.com/workers/cache/)). It is opt-in. On Free I expect it to use up the daily limit rather than cost money (judgment). Never turn it on for an assets-only Worker.

**What is usage-billed:** Workers Paid, Observability, R2, Argo, Cache Reserve, Load Balancing, Stream, Images, Spectrum, Rate Limiting, Log Explorer, Zero Trust, Vectorize and Analytics Engine ([list](https://developers.cloudflare.com/billing/troubleshoot/resolve-cannot-remove-payment-method/), 2026-05-29). Workers Paid is a "minimum charge of $5 USD per month" ([pricing](https://developers.cloudflare.com/workers/platform/pricing/), 2026-12-21). R2 needs a "checkout flow to add an R2 subscription" ([R2](https://developers.cloudflare.com/r2/get-started/)). I did not check the opt-in step of each of the others.

**Controls that exist:**

- **Spending limits** cover only Workers and Durable Objects, and "A limit does not guarantee a maximum invoice amount." ([docs](https://developers.cloudflare.com/billing/manage/spend-management/), 2026-12-22)
- **Budget alerts** cover the whole account but "do not pause or limit usage" ([docs](https://developers.cloudflare.com/billing/manage/budget-alerts/), 2026-11-13). Worth setting at the lowest amount while a card is on file. Whether an account without a usage-based product can create one is UNVERIFIED.
- **No payment method.** "You can only remove a payment method after all paid subscriptions are canceled and outstanding charges are settled." Domain registrations are "not subscription based" ([docs](https://developers.cloudflare.com/registrar/account-options/domain-management/)), but it stays locked in the 24 hours before the renewal attempt, about 30 days before the renewal date ([docs](https://developers.cloudflare.com/billing/troubleshoot/resolve-cannot-remove-payment-method/)). Paid services require one: "you will be required to provide Cloudflare with your credit card information" ([terms 4.1](https://www.cloudflare.com/terms/)).
- **A limited card instead:** "Gift cards and pre-payment cards may not be accepted" ([policy](https://developers.cloudflare.com/billing/understand/billing-policy/), 2026-05-29).

### The risks that remain

1. **Account takeover with a card on file.** The owner is "solely responsible for all activities that occur with such Credentials" ([terms 2.3](https://www.cloudflare.com/terms/)), and "Accidental purchases" and "unexpected billing" are listed as not refundable (policy above). I found no report of this happening. An intruder could add their own card, but not the owner's.
2. **The domain price.** Cloudflare may change prices "effective immediately without need for further notice", but for a term already bought only "when the Registrar Services in question come up for renewal" ([agreement 3.3](https://www.cloudflare.com/domain-registration-agreement/)). Renewing for several years fixes the price for those years. I found no announced increase for `.dev`; UNVERIFIED at the registry.
3. **Forgetting to renew** once the card is gone. Expiry notices come by email, then a 30-day redemption period that "may require an additional fee" ([renewal](https://developers.cloudflare.com/registrar/account-options/renew-domains/)). Set a calendar reminder 60 days ahead.
4. **The free service changes.** It lasts until "termination of the Free Service by Cloudflare in our sole discretion" (terms 2.6). New terms apply from 2027-01-15; [their](https://www.cloudflare.com/terms-update/) sections 2.3, 2.6 and 4.1 change nothing above. The result would be a site that is down, not a bill.
5. **Content limits.** The CDN terms bar "video or a disproportionate percentage of pictures, audio files, or other large files" without a paid service ([terms](https://www.cloudflare.com/service-specific-terms-application-services/)). One text page is far from that.

**Looking for counterexamples (secondary sources).** The best-known dispute, in 2024, was a casino [by its own account](https://robindev.substack.com/p/cloudflare-took-down-our-website) on the $250 Business plan, pressed to buy Enterprise. A [cost guide](https://geekflare.com/guides/cloudflare-cost-optimization/) tells of a $4,868 bill, later waived, for database writes on a $5 plan. Two searches found no Free plan with static files that was billed.

## 2. The alternative: GitHub Pages, with Cloudflare for DNS only

|                 | Workers static assets                                | GitHub Pages                                                                                                                                                                                                        |
| --------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Price           | $0                                                   | $0 for a public repository                                                                                                                                                                                          |
| Traffic         | No limit stated                                      | "_soft_ bandwidth limit of 100 GB per month", then possibly `429` ([limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits))                                                |
| Private source  | Yes, from Actions                                    | Needs [GitHub Pro](https://docs.github.com/en/get-started/learning-about-github/githubs-plans), a paid plan                                                                                                         |
| Headers         | `_headers` file                                      | I found no way to set them                                                                                                                                                                                          |
| Deploy secret   | One API token                                        | None                                                                                                                                                                                                                |
| Domain takeover | The DNS record is made and owned by the same account | Possible if the site is disabled while the record stays; [verify the domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) |

**Judgment: Workers.** For this site alone GitHub Pages would be the simpler choice, because it needs no token. The private second site decides it: there Pages costs money, and two hosting methods are more to maintain than one. Pages is the way out if Cloudflare changes its terms.

Cloudflare Pages was not compared: "If you are starting a new project, use Workers instead of Pages." ([best practices](https://developers.cloudflare.com/workers/best-practices/workers-best-practices/))

## 3. Security of the account and the domain

| Control           | Default?      | What to know                                                                                                                                                                                                 |
| ----------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2FA               | No            | A security key is "phishing-resistant"; "enable at least two different 2FA factors" ([docs](https://developers.cloudflare.com/fundamentals/user-profiles/2fa/), 2026-12-11)                                  |
| Registrar lock    | **Yes**       | "Locked by default" ([product page](https://www.cloudflare.com/products/registrar/)). Anyone with admin rights can unlock it, so it does not stop an intruder. Registry lock is for Enterprise only          |
| Transfer block    | **Yes**       | No transfer within 60 days of registration ([docs](https://developers.cloudflare.com/registrar/account-options/transfer-out-from-cloudflare/))                                                               |
| WHOIS redaction   | **Yes**       | [Docs](https://developers.cloudflare.com/registrar/account-options/domain-management/)                                                                                                                       |
| DNSSEC            | No, one click | Takes "one to two days" ([docs](https://developers.cloudflare.com/registrar/get-started/enable-dnssec/))                                                                                                     |
| HTTPS in browsers | **Yes**       | All of `.dev` is on the [HSTS preload list](https://hstspreload.org/api/v2/status?domain=dev), so browsers never use plain HTTP. An HSTS header is not needed                                                |
| CAA               | No            | Skip it (judgment). Cloudflare adds its own authorities once any CAA record exists, and advises CAA mainly for [uploaded certificates](https://developers.cloudflare.com/ssl/edge-certificates/caa-records/) |
| Global API key    | Exists        | "Full account access". Never use it. `cf` "does not support the Global API Key" ([docs](https://developers.cloudflare.com/cf/get-started/))                                                                  |

**Dangling records.** A Custom Domain's record points at a Worker in the same account, so nobody else can claim it. The risk comes with a `CNAME` to an outside service: delete the record before the service. Use no wildcard record. A Custom Domain's hostname "can appear in public Certificate Transparency (CT) logs", so a subdomain name is never a secret.

**A domain that sends no mail** (judgment, from [RFC 7505](https://www.rfc-editor.org/rfc/rfc7505) and Cloudflare's [security records](https://developers.cloudflare.com/dmarc-management/security-records/)):

| Type  | Name     | Value                            |
| ----- | -------- | -------------------------------- |
| `MX`  | `@`      | priority `0`, server `.`         |
| `TXT` | `@`      | `v=spf1 -all`                    |
| `TXT` | `_dmarc` | `v=DMARC1; p=reject; sp=reject;` |

The API takes `.` as the mail server (deployed). **If forwarding is added later:** [Email Routing](https://developers.cloudflare.com/email-service/) is on the Free plan. Delete the null `MX` first, because such a domain "MUST NOT advertise any other MX", and let Cloudflare replace the SPF record. DMARC can stay.

## 4. The deploy path

| Way                                | Judgment                                                                                                                                                                                                                                                       |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Actions, CLI from the lockfile** | **Chosen.** The checks gate the deploy, the version is pinned, and the token is as narrow as we make it                                                                                                                                                        |
| `cloudflare/wrangler-action`       | No. It wraps one command, and is one more action to trust. Two of its September 2026 releases were [broken](https://github.com/cloudflare/wrangler-action/releases/tag/v4.1.1)                                                                                 |
| Workers Builds                     | No. Its generated token can edit Workers, KV, R2 and the routes of "all zones on the account" ([docs](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/#api-token)), a GitHub App gets repository access, and it builds outside our checks |

### `cf` or Wrangler

|                        | `cf` 1.4.0 (2026-12-23)                                                                                                                    | Wrangler 4.177.0 (2026-12-22)                                                                                                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status                 | [1.0 on 2026-12-08](https://developers.cloudflare.com/changelog/post/2026-12-08-general-availability/); five releases in its first 15 days | Mature. "maintenance support for Wrangler for 18 months after the beta ends" ([Cloudflare](https://blog.cloudflare.com/cloudflare-cf-cli-launch/))                                      |
| What the docs say      | "Use `cf` for new projects." ([Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/))           | "In an existing project, use the CLI that the project already uses." The [static site guide](https://developers.cloudflare.com/workers/static-assets/get-started/) still shows Wrangler |
| Pin as `devDependency` | Yes, and the [CI guide](https://developers.cloudflare.com/cf/ci/) does so. Its own dependencies are ranges, which the lockfile fixes       | Yes. Its dependencies are exact                                                                                                                                                         |
| License                | MIT or Apache-2.0                                                                                                                          | MIT or Apache-2.0                                                                                                                                                                       |
| Install scripts        | None of its own; `workerd` has one                                                                                                         | None of its own; `workerd` and `esbuild` have one each                                                                                                                                  |
| Configuration          | `cloudflare.config.ts`. It does not read `wrangler.jsonc`, and stops if it finds only that                                                 | `wrangler.jsonc`. It does not read `cloudflare.config.ts`                                                                                                                               |
| Token                  | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`                                                                                            | The same                                                                                                                                                                                |

**Recommended: `cf` (judgment).** Starting on Wrangler today means a migration within about 18 months. The usual risk of a young tool is small here: one command uploads a folder, a failed deploy leaves the old version online, and `wrangler.jsonc` would be eight lines if we had to go back. **The case for Wrangler:** years of use, against 24 days.

- **Use the directory form.** `cf deploy ./dist` "skips the build and deploys the files as an assets-only Worker" and uses the settings in `cloudflare.config.ts` ([docs](https://developers.cloudflare.com/cf/projects/#deploy-a-static-assets-directory)). So the Cloudflare Vite plugin is **not needed**, and the prerender step in `vite.config.ts` stays untouched.
- **Do not run `cf init .`, and never run `cf` without the configuration committed.** `cf init .` adds the Vite plugin, edits `vite.config.ts` and turns observability on ([docs](https://developers.cloudflare.com/cf/get-started/first-worker/#start-from-an-existing-project)). Without `cloudflare.config.ts`, CI would do the same "without asking".
- **Size:** `cf` unpacks to 21 MB, and both tools bring `workerd` (154 MB on Linux), `miniflare` and `sharp`, whose `libvips` is LGPL-3.0. None of it reaches the site.
- **Scripts.** pnpm fails an install with unreviewed build scripts ([`strictDepBuilds`](https://pnpm.io/settings/build)), so the answer `false` must be written down. The `workerd` script only checks the binary, or downloads it if the platform package is missing (read in its `install.js`, 1.20261217.1). Without it, `cf deploy ./dist --dry-run` passes (ran), and so does an upload (deployed).

### Configuration

It is [cloudflare.config.ts](../../cloudflare.config.ts).

**Beside `package.json`.** "A project counts as configured only when `cloudflare.config.ts` exists in the directory where you run the command" ([docs](https://developers.cloudflare.com/cf/projects/#automatic-configuration)). In Cloudflare's `workers-sdk`, `agents` and `vinext` and in Hono's `starter`, all 122 such files outside tests are beside a `package.json` (counted 2027-01-01). `tsconfig.node.json` already checks the types of `*.config.ts`.

**Nothing in it is secret,** since the repository is public. The token and the account's ID are secrets of the GitHub environment.

Each field is in the [reference](https://developers.cloudflare.com/cf/projects/cloudflare-config/). `workersDev: false` leaves one public address. Say `previewUrls: false` too, since [Version URLs](https://developers.cloudflare.com/workers/versions-and-deployments/version-urls/) are public when on. [`404-page`](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/) serves `404.html` with status 404; `single-page-application` would answer every wrong address with 200. Logs cost nothing either way; they are off because there is nothing to log. Cloudflare's own `workers-best-practices` skill (plugin 1.0.4) asks for logs and traces on every Worker in production; that is for Workers that run code.

### The workflows

**CI tests, CD deploys, and a ruleset stands between them.** On a pull request `ci.yml` runs `make check` and `e2e.yml` the browser tests. A ruleset on `main` takes only a pull request on which both passed. Then `deploy.yml` builds `main` and deploys it, and tests nothing again.

- **Why the ruleset is needed:** one workflow does not wait for another, so without it `deploy.yml` would put online what `ci.yml` refuses. "The pull request doesn't necessarily have to be approved, but it must be opened" ([GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets)), so it works for one person.
- **"Require branches to be up to date before merging" is on** (same page). Then the source that was tested is the source that is built.
- **Only rebase merges.** They keep the commits and their messages, which `ci.yml` checked. A squash merge makes a new message from the pull request.
- **Strongest argument against:** the gate is a setting, which no file shows and an administrator can switch off. This survey first had tests and deploy in one workflow, with `needs` between them, which holds by itself. The owner preferred to separate the two and to run nothing twice.
- **A private repository on GitHub Free has no rulesets.** There, `needs` on a test job is the way ([survey](https://github.com/palebluedot4/nebula/blob/main/docs/research/ci.md)).
- **Not `workflow_run`,** which would wait for `ci.yml`: zizmor's [dangerous-triggers](https://docs.zizmor.sh/audits/#dangerous-triggers) refuses it and says to use `workflow_call` instead. That needs a change of `ci.yml`, which is the template's.
- **One deploy at a time,** unlike `ci.yml`, where each commit has a group of its own: two must not race. One that waits gives way to a newer one.
- **No cache in the deploy:** zizmor's [cache-poisoning](https://docs.zizmor.sh/audits/#cache-poisoning) warns of workflows that publish what a cache could have changed.
- **Where Cloudflare's [CI guide](https://developers.cloudflare.com/cf/ci/) differs:** it names actions by tag, and keeps the token as a repository secret. The template pins actions by commit, and an environment can give the token to `main` only.

### The token

- **Create:** an [account API token](https://developers.cloudflare.com/fundamentals/api/get-started/account-owned-tokens/), scope **Specified Workers**, this one Worker, **Individual Workers: Editor**. Nothing else. One token for each site.
- **What it can do:** deploy this Worker. It cannot create or delete Workers, edit DNS, or reach R2 and billing ([roles](https://developers.cloudflare.com/workers/authorization/workers/), 2026-12-21). A leaked token could deface this site, and could add script code, which would still stop at the Free limit.
- **Why not more:** creating a Worker needs product-level `Admin`, and attaching a domain needs `Workers Routes` `Write` on the zone. The owner does both once, by hand. Afterwards "you can deploy new Worker versions with only `Editor` access, as long as the deployment does not add, update, or remove that connection".
- **To test:** both CLIs send the domain list at every deploy, and outside a terminal they allow themselves to override an existing DNS record (read in the published code of both versions). The sentence above says an unchanged list passes; the same page also says "Custom Domains do not currently support per-Worker roles". If CI is refused, add `Workers Routes: Write` for this zone only. UNVERIFIED until the first CI deploy.
- **Short-lived credentials: not yet.** Cloudflare's guides for [Actions](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/) and [`cf`](https://developers.cloudflare.com/cf/ci/) know only a stored token. A [request for OIDC](https://github.com/cloudflare/wrangler-action/issues/402) was closed as completed in May 2026, but neither the action's README nor its changelog mentions it. Cloudflare's OIDC features are for Workers that call other services. Give the token an [expiry date](https://developers.cloudflare.com/fundamentals/api/how-to/restrict-tokens/) of a year.

### GitHub

- **This repository:** an environment `production`, deployment branch `main` only, holding the token as an environment secret.
- **The private second site:** on GitHub Free, "environment secrets are only available in public repositories", and branch rules need Pro too ([GitHub](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)). Use a repository secret. Any workflow on any branch there can read it, which is acceptable with one person who can push and a token for one Worker.
- Set `CF_SEND_TELEMETRY: "false"` in the job.

## 5. Zone features that change the HTML

React hydrates this page, so its HTML must arrive unchanged.

| Feature                   | Default on Free                                                                                                                                                                                                       | Do                   |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| Email Address Obfuscation | **On**: "enables email address obfuscation automatically when you sign up". Rewrites `mailto:` links and adds a script ([docs](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/)) | **Turn off**         |
| Web Analytics             | Automatic injection is the default once a site is added; whether a new zone is added by itself is UNVERIFIED ([docs](https://developers.cloudflare.com/web-analytics/get-started/))                                   | Check, disable       |
| Rocket Loader             | "optional"; its default is not stated ([docs](https://developers.cloudflare.com/speed/optimization/content/rocket-loader/))                                                                                           | Check that it is off |
| Bot Fight Mode            | You turn it on. It then injects a script that "cannot be disabled", and ignores skip rules ([docs](https://developers.cloudflare.com/bots/get-started/bot-fight-mode/))                                               | Leave off            |
| Speed Brain               | **On**. Adds a response header, not HTML. It does not prefetch "on routes that run Workers" ([docs](https://developers.cloudflare.com/speed/optimization/content/speed-brain/))                                       | Leave                |
| AI crawlers               | All allowed for new domains ([docs](https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/))                                                                                                 | The owner's choice   |
| `robots.txt`              | Without one, a Free domain serves a "Content Signals Policy" with no preferences ([docs](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/))                                       | Leave, or add one    |

**Do these touch a Worker's static assets?** Not with the settings above: the served HTML, script and stylesheet were identical to `dist/` (deployed). What they do when on is UNVERIFIED. Obfuscation skips HTML "specifically added by a Worker", which does not clearly cover assets. A [blog post](https://medium.com/swlh/cloudflare-pages-and-react-hydration-problems-only-on-custom-domain-957f5598ebe8) (secondary) reports broken React hydration from it on Cloudflare Pages, only on the custom domain. So turn it off and compare the served HTML. Do not use `Cache-Control: no-transform` instead: it also [disables compression](https://developers.cloudflare.com/cache/concepts/cache-control/).

## 6. Response headers

By default every asset gets `Cache-Control: public, max-age=0, must-revalidate` and an `ETag` ([docs](https://developers.cloudflare.com/workers/static-assets/headers/), 2026-12-22). Every file keeps it. This survey first gave the files in `/assets/`, which have a hash in their name, a year and `immutable`, as the same page shows. But a rule applies by the address, also to a 404 (read in the asset worker of `miniflare` 5.20261217.1; that production does the same is judgment). A browser that asks for a new file before a deploy has reached its location would then keep the 404 for a year. An unchanged file costs one request without a body, and most readers come once. `_headers` runs no script, and I found no charge for it; the limit is 100 rules. Vite copies `public/_headers` into `dist/`.

They are in [public/_headers](../../public/_headers).

- **From:** OWASP's [header list](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html) for the last two headers and for `frame-ancestors`, which "obsoletes X-Frame-Options"; MDN's [CSP guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) says to set it to `'none'`.
- **`'unsafe-inline'` is for styles only.** The prerendered HTML has `style="--i:0"` attributes and a `<style>` inside `<noscript>`. Scripts stay limited to our own files.
- **The browser tests send this policy** with each page, and fail when it blocks something: without `'unsafe-inline'`, and without `script-src` (ran). A font or image added later needs its own entry.
- **Left out (judgment):** HSTS (section 3); `Permissions-Policy` and the cross-origin headers, which protect features that this page does not use.

## 7. The apex, `www` and a second site

- **This site is on a subdomain,** and the apex and `www` redirect to it ([domain-layout.md](domain-layout.md)). This survey first had the site on the apex and `www` redirecting there with a 301; the apex is now kept for an overview, so the redirect is a 302.
- **An apex works too.** Custom Domains are "routes to a domain or subdomain (such as `example.com` or `shop.example.com`)" ([docs](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)). Cloudflare makes the DNS record and the certificate. Remove any `CNAME` on that name first.
- **The redirect, free, without a script:** a proxied `AAAA` record to `100::` for `@` and for `www`, and one redirect rule for both hosts, status 302, which keeps the path and the query ([settings](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/settings/)). "Cloudflare does not add a `Cache-Control` header to redirect responses", and browsers can cache a 301. Free includes 10 such rules.
- **A second site** is another Worker with its own name, `domains: ["name.example.com"]` and its own token. The zone settings of section 5 then apply to both.

## Unverified and limits

- Everything marked UNVERIFIED above. Of these, the first deploy from CI settles the token's scope.
- UNVERIFIED: what happens when a Free account uses up its Workers Builds minutes. Not used here.
- I saw no signed-in dashboard: names and places of settings are from the documentation.
- Prices and terms are as shown to a visitor on the day above.
