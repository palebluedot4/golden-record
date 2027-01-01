---
checked: 2027-01-01
decides:
  - README.md
  - package.json
---

# Licensing the public repository of a personal website

Read on 2027-01-01, without signing in. Star counts move daily. This is not legal advice.
"Judgment" marks my own conclusion. UNVERIFIED marks a claim I could not confirm at a primary source.

## Answer in brief

- **Granting no license is allowed.** In 12 well-known personal sites, 3 say nothing about a license, 8 name one open license for everything, and 1 splits code from content.
- **It does not stop everything.** GitHub's terms still let other users view and fork a public repository, and let GitHub train AI models on it.
- **Say it in words.** Silence reads as an oversight. Put a short section in the README, have no LICENSE file, and set `"license": "UNLICENSED"` beside `"private": true`.
- **Strongest argument against (judgment):** what deserves protection is the resume, prose and images, and those can be reserved alone. Reserving the code as well protects little, because much of it is template code that is already public under Apache-2.0, and it forbids visitors the harmless reuse of a snippet.
- **Chosen on 2027-01-01, before the first push: no license, for the code and the content.** The README says so, `package.json` says `UNLICENSED`, and there is no LICENSE file. A license can still be added later. Taking one back does not reach copies already taken: a grant under Apache-2.0 is "irrevocable" ([section 2](https://www.apache.org/licenses/LICENSE-2.0)).
- **Rejected (judgment):** one open license for everything, because it would also let others reuse the resume, prose and images; and a license for the code alone, because this is a personal page, and its reusable part, the tooling, is already open in nebula.
- **What would change this:** a wish to let others reuse the code. Then license the code alone, as at the end of section 3.

## 1. What no license means on GitHub

**Others get no right to reuse.** "You're under no obligation to choose a license. However, without a license, the default copyright laws apply, meaning that you retain all rights to your source code and no one may reproduce, distribute, or create derivative works from your work." ([GitHub Docs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository))

**Except what the Terms of Service grant** ([sections D.4 and D.5](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service), effective 2026-04-27):

- To other users: "By making a repository public, you grant other Users a nonexclusive, worldwide license to use, display, perform and reproduce (by forking) Your Content through the Service as permitted by GitHub's functionality."
- To GitHub and its affiliates: the right to store, display and copy the content, "including by training AI Features". This applies with or without a license.
- Section D.3: the licenses "end when you remove Your Content, unless other Users have forked it".

**What [choosealicense.com](https://choosealicense.com/no-permission/) adds:**

- "nobody else can copy, distribute, or modify your work without being at risk of take-downs, shake-downs, or litigation."
- To the owner: "Disallowing use of your code might not be what you intend by 'no license.'"
- To visitors: "Unless the software includes strong indications to the contrary, lack of a license is probably an oversight." It suggests that they open an issue to ask for one.
- With outside contributors, each holds copyright in their part, and "'nobody' starts including you".

## 2. What real repositories do

**Sample.** I tried 36 repository names from memory, mostly web developers. Of these, 16 were the source of a live personal site, not archived and not a starter template. The table has the 12 with the most stars. It is a convenience sample of famous people who chose to publish their source, so it is **not representative**. I read the LICENSE file, README and `package.json` of each, where they exist.

| Repository                                                                            | LICENSE file                                  | Says elsewhere                           | Pattern     |
| ------------------------------------------------------------------------------------- | --------------------------------------------- | ---------------------------------------- | ----------- |
| [gaearon/overreacted.io](https://github.com/gaearon/overreacted.io)                   | none                                          | nothing                                  | No license  |
| [brianlovin/briOS](https://github.com/brianlovin/briOS)                               | none                                          | nothing                                  | No license  |
| [wesbos/wesbos](https://github.com/wesbos/wesbos)                                     | none                                          | nothing                                  | No license  |
| [bchiang7/v4](https://github.com/bchiang7/v4) (an older version, still online)        | MIT                                           | README asks for a link back              | One license |
| [sindresorhus.github.com](https://github.com/sindresorhus/sindresorhus.github.com)    | MIT                                           | nothing                                  | One license |
| [swyxio/swyxdotio](https://github.com/swyxio/swyxdotio)                               | MIT                                           | nothing                                  | One license |
| [simonw/simonwillisonblog](https://github.com/simonw/simonwillisonblog)               | Apache-2.0                                    | nothing                                  | One license |
| [jakearchibald/jakearchibald.com](https://github.com/jakearchibald/jakearchibald.com) | Apache-2.0                                    | nothing                                  | One license |
| [kentcdodds/kentcdodds.com](https://github.com/kentcdodds/kentcdodds.com)             | "private, non-commercial use under the" GPL 3 | README badge: GPL 3.0                    | One license |
| [mxstbr/mxstbr.com](https://github.com/mxstbr/mxstbr.com)                             | none                                          | README: MIT, "with attribution"          | One license |
| [rauchg/blog](https://github.com/rauchg/blog)                                         | none                                          | `package.json` only: MIT                 | One license |
| [antfu/antfu.me](https://github.com/antfu/antfu.me)                                   | MIT                                           | README: words and images CC BY-NC-SA 4.0 | Split       |

**Three more, looked up on purpose and not counted,** because they state a reservation in words:

- [mitsuhiko/lucumr](https://github.com/mitsuhiko/lucumr/blob/HEAD/LICENSE): the LICENSE file says "This repository is _not_ open source". The author first had no file, "but apparently some people have a different understanding of how licensing works".
- [geerlingguy/jeffgeerling-com](https://github.com/geerlingguy/jeffgeerling-com#license): configuration and assets are Apache-2.0; "All content and images are Copyright Jeff Geerling. All rights reserved."
- [maxboeck/mxb](https://github.com/maxboeck/mxb#license): reuse "parts of this codebase" with attribution, but "don't copy the entire thing". Its `package.json` says "CC BY-SA", which does not match.

**What this shows (judgment).** Most of the one-license sites never mention their prose or images, so an open license probably covers them by accident. Extra wishes often do not match the license: [GPL 3](https://choosealicense.com/licenses/gpl-3.0/) permits commercial use, which kentcdodds excludes, and [MIT](https://choosealicense.com/licenses/mit/) does not require the link back that bchiang7 asks for. The two that separate code from content, antfu and geerlingguy, do it with one plain sentence in the README.

## 3. How to state "no license"

| Place            | What the source says                                                                                                                                                                                   | Do (judgment)     |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------- |
| README           | You may "add a copyright notice and statement that you are not offering any license in a prominent place" ([source](https://choosealicense.com/no-permission/))                                        | One short section |
| LICENSE file     | "You don't have to do anything to _not_ offer a license" (same page)                                                                                                                                   | No file           |
| `license` in npm | "if you do not wish to grant others the right to use a private or unpublished package under any terms": `"UNLICENSED"` ([npm 11](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#license)) | Set it            |
| `private` in npm | "npm will refuse to publish it" ([npm 11](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#private)). It says nothing about rights                                                          | Keep `true`       |

`UNLICENSED` is not [`Unlicense`](https://choosealicense.com/licenses/unlicense/), which gives the work to the public domain.

**What GitHub shows.** It compares the LICENSE file with a list of known licenses ([docs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository#detecting-a-license)) and shows a detected one "at the top of the repository page" ([docs](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/adding-a-license-to-a-repository)). Observed in the public API and page source:

- **No LICENSE file:** no license is shown, even if the README ([mxstbr](https://api.github.com/repos/mxstbr/mxstbr.com)) or `package.json` ([rauchg](https://api.github.com/repos/rauchg/blog)) names one.
- **A file with its own wording:** a tab called only "License"; the API says `NOASSERTION` ([kentcdodds](https://api.github.com/repos/kentcdodds/kentcdodds.com)).
- **A known text:** its name, such as "MIT" ([antfu](https://api.github.com/repos/antfu/antfu.me)).

**Wording in the README (judgment):**

> Copyright 2027 Bruce Yeh. All rights reserved. The source is public to read, but no license is granted beyond what GitHub's Terms of Service require. The tooling comes from nebula, which is Apache-2.0.

**If the code should be open after all:** add an Apache-2.0 LICENSE file, and say in the README: "Text, images and the resume are not covered: all rights reserved." Multiple licenses are fine "as long as you are explicit about which license applies to each part" ([source](https://choosealicense.com/non-software/)). Creative Commons fits only the content: it advises against its licenses for software, and they are irrevocable too ([FAQ](https://creativecommons.org/faq/)).

## 4. The Apache-2.0 template

**Judgment: it imposes nothing on the owner.** The duties in [section 4](https://www.apache.org/licenses/LICENSE-2.0) (pass on the license, mark changed files, keep notices) bind "You", defined as someone "exercising permissions granted by this License". A sole copyright holder needs no permission for their own code and can "change to whatever license" they want ([Open Source Guides](https://opensource.guide/legal/#what-if-i-want-to-change-the-license-of-my-project)). The template's [README](https://github.com/palebluedot4/nebula#license) also says that a generated project "chooses its own".

Two limits. The template code stays available to everyone under Apache-2.0 from nebula. And this holds only while the owner wrote all of it: the [commit history](https://github.com/palebluedot4/nebula/commits/) shows one account, and there is no NOTICE file, but I did not check whether any text was copied from elsewhere.

## Unverified and limits

- UNVERIFIED: whether the authors of the three sites without any statement meant to reserve their rights or forgot.
- UNVERIFIED: the API's license value for `brianlovin/briOS` and `jakearchibald/jakearchibald.com`, because the anonymous rate limit was reached. For these I read the files and the page source.
- UNVERIFIED: how the signed-in interface looks. I read only the public API and page source.
- No source I read says how the resume itself should be treated, or how often unlicensed sites are copied.
- Copyright differs by country. I checked no national law.
