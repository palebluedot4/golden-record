---
checked: 2027-01-01
decides:
  - index.html
  - cloudflare.config.ts
  - .github/workflows/deploy.yml
---

# Which hostname for this site, and a naming rule for later ones

Read on 2027-01-01, without signing in. "Judgment" marks my own conclusion. UNVERIFIED marks what no primary source confirmed. The owner decided on 2027-01-01.

## Answer in brief

- **No standard settles this.** RFCs say what DNS, cookies and HSTS do, not where a person's page goes. Google says "do whatever makes sense for your business". The rest is convention.
- **Chosen: this site at `resume.palebluedot4.dev`.** The apex is kept for an overview of all sites, in which the resume is one entry.
- **Until that overview exists, the apex and `www` redirect here with a 302.** Not a 301: browsers may keep a permanent redirect, and would still send people to the resume once the apex has its own page.
- **Naming rule (judgment):** every site gets one label below the apex, `<name>.palebluedot4.dev`, where the name is what visitors call it. Section 5 has the whole rule.
- **This survey first recommended the apex,** because 19 of 20 well-known engineers have their personal site at a bare domain, and a home page can grow into a hub. That changed on the same day: this site is a resume and the overview is planned, so the apex would have changed its meaning under links that are already printed. The [W3C](https://www.w3.org/Provider/Style/URI) warns that nobody can count such links.
- **Strongest argument against:** it goes against the sample, in which only 1 of 20 uses a subdomain for the personal site, and the apex has no page of its own for now.
- **Security does not decide it.** All hosts under the domain are one _site_ to a browser, whichever of them has the resume.
- **Old address:** its repository is deleted once this site works, without a redirect. Section 6 says what that costs.

## 1. What authorities say

| Question                 | Source                                                                                                                                        | Exact words                                                                                                                       |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Subdomain or path        | [Google, SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)                                         | "do whatever makes sense for your business"                                                                                       |
| Words in the name        | same page                                                                                                                                     | "the keywords in the name of the domain (or URL path) alone have hardly any effect beyond appearing in breadcrumbs"               |
| Name shown in results    | [Google, site names](https://developers.google.com/search/docs/appearance/site-names)                                                         | One name per site, "where a site is defined by the domain or subdomain"; none "at the subdirectory level"                         |
| Apex or `www`            | [MDN](https://developer.mozilla.org/en-US/docs/Web/URI/Guides/Choosing_between_www_and_non-www_URLs)                                          | "you need to choose one and stick with it"                                                                                        |
| Apex or `www`, on GitHub | [GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages) | "We recommend always using a `www` subdomain, even if you also use an apex domain."                                               |
| `www` on Cloudflare      | [Cloudflare Pages](https://developers.cloudflare.com/pages/how-to/www-redirect/)                                                              | No preference stated. The guide is called "Redirect www to domain apex"                                                           |
| Stable names             | [W3C, Cool URIs don't change](https://www.w3.org/Provider/Style/URI)                                                                          | "Don't forget the domain name." "be very, very careful before using more than one domain name for more than one type of document" |

The site name rule favours hostnames over paths for separate projects: each subdomain can have its own name in results. GitHub's advice on `www` is for sites that it serves. I found no reason for it on that page that applies here.

## 2. What engineers do

**Rule for the sample, fixed before I opened a site.** The first 48 accounts on GitHub by followers, in the order of its [search API](https://api.github.com/search/users?q=type:user+followers:%3E20000&sort=followers&order=desc&per_page=50). I kept each one that is a person who writes software and whose profile links to a domain that presents that person. I left out empty fields, social networks, `github.io` addresses, and sites of a company, course or product. That leaves 20. I requested the bare domain and `www` of each, and read the home page for links.

| Site                                                  | `www`              | Where other work is                                                        |
| ----------------------------------------------------- | ------------------ | -------------------------------------------------------------------------- |
| [evanyou.me](https://evanyou.me/)                     | to bare domain     | Separate domains: vuejs.org, voidzero.dev                                  |
| [danabra.mov](https://danabra.mov/)                   | to bare domain     | Separate domains: overreacted.io, justjavascript.com                       |
| [sindresorhus.com](https://sindresorhus.com/apps)     | to bare domain     | Paths, one for each app: `/dato`                                           |
| [jakewharton.com](https://jakewharton.com/)           | to bare domain     | Subdomain for a service: `mastodon.`                                       |
| [hitesh.ai](https://hitesh.ai/)                       | fails (522)        | Goes to hiteshchoudhary.com, where `www` redirects. Separate: chaicode.com |
| [addyosmani.com](https://addyosmani.com/)             | to bare domain     | A second domain with subdomains: `stoic.addy.ie`, `patterns.addy.ie`       |
| [steipete.me](https://steipete.me/)                   | to bare domain     | Separate domain: openclaw.org                                              |
| [geohot.com](https://geohot.com/)                     | serves a copy      | Separate domains: comma.ai, tinygrad.org                                   |
| [johnmwendwa.com](https://johnmwendwa.com/)           | to bare domain     | Hosts of the platform: `*.vercel.app`                                      |
| [getify.me](https://getify.me/)                       | to `me.getify.com` | The bare name goes there too. getify.com is the company                    |
| [sebastianraschka.com](https://sebastianraschka.com/) | to bare domain     | Paths, and a subdomain for the newsletter: `magazine.`                     |
| [kamran.fyi](https://kamran.fyi/)                     | to bare domain     | Separate domains: roadmap.sh, driverjs.com                                 |
| [antfu.me](https://antfu.me/projects)                 | to bare domain     | Subdomains with project names: `handle.`, `yak.`, `qrcode.`                |
| [liaoxuefeng.com](https://liaoxuefeng.com/)           | to bare domain     | Paths: `/books`                                                            |
| [moure.dev](https://moure.dev/)                       | to bare domain     | Separate domain: mouredev.com                                              |
| [wesbos.com](https://wesbos.com/)                     | to bare domain     | Separate domain: BeginnerJavaScript.com                                    |
| [kentcdodds.com](https://kentcdodds.com/)             | to bare domain     | Separate domains: epicweb.dev, epicreact.dev                               |
| [tinyclouds.org](https://tinyclouds.org/)             | fails              | No site of their own linked, only GitHub                                   |
| [invece.org](https://invece.org/)                     | serves a copy      | Separate domain for the blog: antirez.com                                  |
| [tiangolo.com](https://tiangolo.com/)                 | fails (522)        | Subdomains with project names: `fastapi.`, `typer.`, `sqlmodel.`           |

**Counts.**

- Personal site, where it finally lands: **19 at a bare domain, 1 at a descriptive subdomain** (`me.getify.com`), 0 at `www`.
- **Code name as a subdomain for the personal site: 0.** Two whole domains, tinyclouds.org and invece.org, do not name the person.
- `www` of the final domain: 15 redirect to the bare domain, 2 serve a copy, 2 fail, and 1 is the getify case.
- Main place for other work: 11 separate domains, 4 subdomains, 2 paths, 3 none of these.
- Where subdomains hold projects (antfu, tiangolo, and addyosmani on a second domain), the label is the project's name.

**What the sample cannot show.** It has famous people, who can afford a domain for each product and had a name to put in it. It says what is common, not what works better, and nothing about recruiters. I saw only what the home page and one to three more pages link to, so unlinked subdomains are missing. A failing `www` was seen from one network on one day.

## 3. Security between sites on one domain

**Separate origins, same site.** "Websites that have the same scheme and the same eTLD+1 are considered 'same-site'" ([web.dev](https://web.dev/articles/same-site-same-origin)). `dev` is in the [Public Suffix List](https://publicsuffix.org/list/public_suffix_list.dat), so `palebluedot4.dev` and everything below it are one site. `github.io` is there too, which is why the old address shares a site with nobody.

- **Scripts** of one host cannot read the other's pages: a different host is a different origin. The old way around that is closing: "The `document.domain` setter is deprecated. It undermines the security protections provided by the same origin policy" ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Document/domain)). Neither site should set it.
- **Cookies cross over.** "Cookies do not provide integrity guarantees for sibling domains" ([RFC 6265, 8.6](https://www.rfc-editor.org/rfc/rfc6265#section-8.6)): any host can set one for the whole domain. Without `Domain=` a cookie goes only to the host that set it. The `__Host-` prefix means that it is "only sent to the host that set them, and not to any other host on the domain" ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie)).
- **SameSite does not separate the two** (judgment, from the definition above). A site with a login needs its own CSRF protection against its siblings.
- **HSTS is already settled.** "Every .dev domain is on the HSTS preload list" ([Google Registry](https://www.registry.google/domains/dev/)), and Chromium's [list](https://raw.githubusercontent.com/chromium/chromium/main/net/http/transport_security_state_static.json) has `dev` with `"include_subdomains": true`. `includeSubDomains` on the apex would add nothing in browsers with that list.
- **Takeover.** It happens when a subdomain has a CNAME "but no host is providing content for it" ([MDN](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Subdomain_takeover)). The attacker then sits inside the site, with the cookie powers above and the owner's name in the address bar.
- **Wildcards.** GitHub: "We strongly recommend that you do not use wildcard DNS records, such as `*.example.com`. These records put you at an immediate risk of domain takeovers" ([docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)).
- **A subdomain's name is public.** Cloudflare issues a certificate for the exact hostname, and "that hostname can appear in public Certificate Transparency (CT) logs, even if you already have a wildcard certificate" ([Workers](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)). A private repository does not hide the name of its site.

**Does the apex change any risk? (judgment) Hardly.** A static page without a login or cookies has little to lose to a sibling. Two small differences:

- A `Domain=` cookie or `includeSubDomains` set by the apex reaches every subdomain. A static resume sends neither.
- A resume on the apex needs no CNAME of its own to dangle.

The second site has the same exposure either way. What protects it is the cookie prefix and clean DNS, not where the resume is.

## 4. Practical points

**Length.**

| Address                          | Characters |
| -------------------------------- | ---------- |
| `palebluedot4.dev`               | 16         |
| `www.palebluedot4.dev`           | 20         |
| `about.palebluedot4.dev`         | 22         |
| `palebluedot4.github.io` (today) | 22         |
| `resume.palebluedot4.dev`        | 23         |
| `golden-record.palebluedot4.dev` | 30         |

**On a printed resume (judgment; I did not look for studies).** The bare domain is the shortest, equals the GitHub user name next to it, and has one unusual word to type. `golden-record` adds a hyphen and a second riddle. The page title says "Bruce Yeh | Senior Backend Engineer", and only the README explains the code name.

**A code name in public (judgment).** It fits a repository, which needs a unique name, and a product that people know by it. For the personal site the person is the product.

**If the apex later gets another use.** "When you change a URI on your server, you can never completely tell who will have links to the old URI" ([W3C](https://www.w3.org/Provider/Style/URI)). Printed resumes cannot be redirected at all. So the resume gets a name of its own, which never has to change, and the overview links to it in its first screen.

**When a hub pays off (judgment).** With about four public sites or more, of which none is clearly the main one. With two, it is one more click before the resume. A "Projects" section here does the same.

**DNS at the apex.** A CNAME is not possible there in standard DNS: "If a CNAME RR is present at a node, no other data should be present" ([RFC 1034, 3.6.2](https://www.rfc-editor.org/rfc/rfc1034#section-3.6.2)), and the apex always has SOA and NS records. At Cloudflare this is solved: flattening at the apex "occurs by default for all plans" ([docs](https://developers.cloudflare.com/dns/cname-flattening/set-up-cname-flattening/)). Pages needs the domain as a zone in the same account for an apex ([docs](https://developers.cloudflare.com/pages/configuration/custom-domains/)). If the DNS ever leaves Cloudflare, the new provider must offer ALIAS, ANAME or flattening.

**`www` needs its own rule.** "A Worker attached to example.com will not receive requests sent to <www.example.com>" ([Workers](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)). That page shows the redirect rule and the DNS record it needs.

## 5. The naming rule (judgment)

1. **The apex is the overview** of the person and their sites. Until it exists, it and `www` redirect to the resume with a 302.
2. **Every site gets one label,** this one too: `<name>.palebluedot4.dev`, with the name its visitors know. For a product that is its public name, for a service its function (`status`, `blog`). Use lower-case letters, digits and hyphens.
3. **Only one level.** The free Universal SSL covers "the root domain" and "first-level subdomains" and no deeper ([Cloudflare](https://developers.cloudflare.com/ssl/edge-certificates/universal-ssl/limitations/)). Previews stay on the platform's own domain.
4. **Nothing in the name that changes:** no technology, version, status or employer. The name is public from the first certificate on, so choose it before that.
5. **One record for each host, no wildcard.** When a site ends, remove its DNS record first and then the project. Do not give a retired name to something else.
6. **Cookies stay on their host:** no `Domain=`, and the `__Host-` prefix for a session.
7. **A project that outgrows this** gets its own domain, which is where 11 of the 20 have their other work, and its subdomain redirects there by 301.

## 6. The old address, palebluedot4.github.io

**Decided on 2027-01-01: the old repository is deleted, without a redirect.** This survey first said to set the new domain as the old repository's custom domain, for a 301 that is kept for good. The owner wants to keep no second repository for it.

**What it costs.** The old address answers 404, in every copy of a link that nobody can change. So change the links that can be changed, such as profiles and the resume, before the deletion.

**Order (judgment).**

1. Publish here, with `og:url` and the canonical link at the new address, and check the site.
2. Replace the old address on profiles and in the resume.
3. Delete the old repository, after a copy of what exists only there.

**Rejected: a redirect.** It was the better choice for links that are already out. GitHub answers with a 301 that keeps the path, also when the domain is hosted elsewhere: seen that day at `addyosmani.github.io` and `mxstbr.github.io`, and not documented. Google advises to keep redirects "for as long as possible, generally at least 1 year" ([docs](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)). It needs the old repository, or an empty one of the same name, so it can still be added later (judgment).

## 7. Rejected options, with their strongest argument

- **`golden-record.palebluedot4.dev`:** one rule for all sites without an exception, and the apex stays free. Rejected: the longest address, a riddle to a recruiter, and no example in the sample.
- **`www.palebluedot4.dev` as the main address:** GitHub recommends it, and cookies of `www` stay away from siblings. Rejected: by custom `www` is the same site as the apex, which is kept for the overview (judgment), and this site has no cookies.
- **The apex, `palebluedot4.dev`:** the shortest address, and the common choice. Rejected: the overview is to go there, and printed links cannot be changed.
- **`about.`:** fits a personal page. Rejected: the overview will be that page, and this one is a resume.
- **A hub at the apex now:** the cleanest structure for many sites. Rejected for now: with one site it is one more click and one more page to maintain.
- **Paths, `palebluedot4.dev/<project>`:** one host and one certificate. Rejected: all projects would share one origin, and a separate, private repository would have to deploy behind the same host.

## What would change the answer

- The overview is given up. Then the apex can keep its redirect, or take this page.
- The overview takes the resume in, for example at `palebluedot4.dev/resume`. Then `resume.` redirects there with a 301, and no printed link breaks.
- A site with logins next to one that runs other people's code. Then put the second on a separate domain.
- The owner buys a domain with their own name. Then that is the apex for the person.

## Unverified and limits

- UNVERIFIED: that a redirect from a new, empty repository works like the two that were seen.
- UNVERIFIED: how recruiters react to any of these names. I did not search for data on it.
- UNVERIFIED: that `www` is down for everyone at the three sites where it failed.
- I did not test any DNS record, and made no request with the owner's domain.
