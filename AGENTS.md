# AGENTS.md

This file is a map. Detail lives in the files it names, and what the project is
in `README.md`.

## Boundaries

- **Scale:** One maintainer, a small public website, no uptime promise.
  Size every design to this, and say what growth would change the choice.
- Ask before you push, publish, deploy, pay for anything, turn on a metered service
  or make an exception to a check.
- `main` changes only through a pull request on which `check` and `e2e` pass. To merge
  one is to deploy the site. A ruleset on GitHub enforces the first.
- This repository is public. A personal detail of the owner goes in it only after
  they agreed to publish it. No secret and no private name goes in it, commit
  messages included.

## Commands

- `make check`: the definition of done. Fast and offline; it also runs each time
  Claude stops.
- `make fmt`: formats and fixes everything in place.
- `make setup`: installs the pinned tools and the git hook. The user runs it.
- `make e2e`: the browser tests. Run it before you commit a change to what the page
  shows or does. It needs `make browser` once, which the user runs.
- `make help`: the rest.
- `pnpm dev`: Vite's development server.

Run `make check` before every commit. If a tool is missing, say so rather than
installing it.

## Read first

Claude Code loads a rule by itself when it opens a file that the rule is about. A
command such as `pnpm add` opens none, and other agents load no rule. So read the file
yourself before you:

- release a version, or write its notes: `.claude/skills/release/SKILL.md`
- add or update a package, tool, action, skill or plugin: `.claude/rules/dependencies.md`
- make an exception to a check: `.claude/rules/exceptions.md`
- write a skill: `.claude/rules/skills.md`
- set up or change what other projects have too, such as CI, a Dockerfile or the GitHub
  page: `.claude/rules/shared-surveys.md`, which names the survey to read
- research a tool or a convention: `.claude/rules/research.md`
- write a README: `.claude/rules/readme.md`
- write any other file through a shell command: its rule in `.claude/rules/`
- change a hook, a permission or another control: `docs/harness.md`
- change the site's address, a redirect or DNS, or add a site:
  `docs/research/domain-layout.md`
- change the hosting, the deploy, a response header or a Cloudflare setting:
  `docs/research/hosting.md`
- change the license, or what the README says about it: `docs/research/licensing.md`
- write or edit the English text of the page: `.claude/skills/humanizer/SKILL.md`

What says that it belongs to the template, and `scripts/harness/`, is not edited here. A
change belongs in the template: RES-1 in `.claude/rules/research.md` says what to ask
before you open an issue there.

## Working

- Before calling a change finished, use the `review-change` skill. Also important in
  this project: every claim about the owner, which must be true and confirmed by them.
- Where rules and authorities are silent, match the surrounding file.
- Your sandbox cannot write some tracked files, such as those in `.claude/hooks/` and
  `scripts/harness/`: `docs/harness.md` names them. Ask the user to run a `git switch` or
  `git rebase` that changes one: it leaves the old file there, which you never commit.
- Every claim in a commit message, a release or a document is literally true. Open its
  source; if you find none, say so.
- Conventional Commits, without a scope: `fix: correct a link`.
  The hook checks the form. A body says why, when the title and the diff do not show it.
- No line credits an AI or a co-author: whoever commits a change answers for it.
- Held versions: none.

## Departures

Rules of the template that do not apply here, by ID and with the reason. This
list wins.

- None yet.
