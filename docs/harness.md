# Harness

What shapes and checks the work of agents here. It is for whoever changes the
harness; ordinary work does not need it.

A **guide** steers before the work, and a **sensor** checks after it. Either is
**computational**, when a program decides, or **inferential**, when a model does
(<https://martinfowler.com/articles/harness-engineering.html>). The controls are
grouped by those four kinds, so that a gap shows. Prefer a computational control:
prose is a request and not a guarantee.

Each control says:

- **Why:** the failure it prevents, and who advises it or that it was the
  maintainer's decision.
- **Proof:** how we know that it works: a test, or what was seen and when.
- **Misses:** what gets past it.
- **Needs:** only where it asks something of the machine or of the user.
- **Remove when:** only where something could make it unnecessary.

Detail stays in a comment beside the control. There are no tables here: Prettier
aligns a table, so changing one cell can change every row.

Most controls come from a template, which `make template-update` follows. This
file is the project's own, so that it can say what is true here. "The template's
tests" are in the template's repository, which `.copier-answers.yml` names.

## Guides, computational

### Permission rules, in `.claude/settings.json`

- **Why:** An accident that is hard to undo: a secret read, the commit hook
  skipped. A push asks first. Anthropic advises a deny rule for what must not
  happen
- **Proof:** None yet in this project
- **Misses:** The same act written another way, such as `sh -c 'git push'`. The
  rules match text

### Sandbox, in `.claude/settings.json`

- **Why:** A command that writes or reaches further than its task. Anthropic advises
  a sandbox
- **Proof:** Seen on 2027-01-01: it stopped Copier, run by Claude, from writing to its
  cache in the home directory
- **Read-only in it,** because hooks run code from there, in the directory that the
  session started in: `.claude/hooks/`, `.githooks/`, `scripts/harness/`, `bin/` and
  `node_modules/`. Also the configuration that can name a plugin: `.prettierrc.yaml`,
  `.oxlintrc.json` and `.oxlintrc.base.json`. Claude Code itself adds
  `.claude/settings.json` and `.claude/skills/`
- **Misses:** File tools, hooks, `git push` and some `gh` commands run outside it. The
  largest gap is the Stop hook: it runs `make check`, and with it any test or script
  that Claude wrote, with the user's own rights. Smaller ones are a file of this project
  that the configuration above names, such as a plugin, and a push from a linked
  worktree, which runs its `.githooks/`
- **Needs:** macOS, or Linux or WSL2 with `bubblewrap` and `socat`: Claude Code does
  not start here without it. The user runs `make setup` and `make template-update`,
  which need the network and write files that it protects, and any Git command that
  changes such a file, such as a switch to a branch with another version of it

### Shared tools in worktrees, in `.claude/settings.json`

- **Why:** Agents that work in parallel, each in a Git worktree that Claude Code makes.
  Without tools there, nothing can be checked or committed. `symlinkDirectories`, a
  setting of Claude Code for this, links those of the main checkout
- **Proof:** The template's tests run the whole gate in a worktree with such links
- **Misses:** A worktree made with `git worktree add` has no links. A branch that
  changes a dependency needs `make setup` in its worktree, which gives it tools of its
  own, and so does one that needs Terraform's providers or modules

## Guides, inferential

### `AGENTS.md`

- **Why:** An agent that guesses what the code does not show: the boundaries, and
  where things are explained. Anthropic and OpenAI both advise a short file
- **Proof:** Only that the paths it names exist (`make harness-check`). Whether it
  improves the work is not measured
- **Misses:** A model can ignore any line of it, and nothing notices a sentence
  that has become false
- **Remove when:** A line goes once a tool enforces it, or a newer model does the
  same without it

### Rules, in `.claude/rules/`

- **Why:** Code in a style that the authorities advise against, a change larger
  than its task, a careless update, a README written from memory. Each file holds only
  what no tool checks, and most load only with the files they are about, so that
  `AGENTS.md` stays short. What is in a rule, an update can also correct; what is in
  `AGENTS.md`, it cannot
- **Proof:** None. The sources of each rule are in the template's surveys
- **Misses:** A file written through a shell command does not load its rule, and work
  that starts with no file loads none: `AGENTS.md` lists both under "Read first"
- **Remove when:** A linter gets the rule

### Shared surveys, `.claude/rules/shared-surveys.md`

- **Why:** The same thing done differently in each project, because nobody opened what was
  already found. It names the template's survey for each kind of work
- **Proof:** None yet in this project
- **Misses:** Claude can skip it, and without a network it cannot open a survey

### Skill `release`, in `.claude/skills/`

- **Why:** Release notes written from memory or from commit titles, and a tag on a commit
  that no check has passed. Anthropic advises a skill for a procedure
- **Proof:** None yet in this project
- **Misses:** Claude can forget to use it, although `AGENTS.md` names it

## Sensors, computational

### `make check`

- **Why:** Work called done that is not. One definition of done, the same for a
  person and an agent, fast enough for every stop. Anthropic advises giving an
  agent a check that it can run
- **Proof:** For each check, a file with one mistake must fail, in the template's
  tests
- **Misses:** What no check looks at, such as whether a document is true

### Browser tests, `make e2e` and `.github/workflows/e2e.yml`

- **Why:** What the other tests cannot see: layout, scrolling, dialogs, motion, print,
  accessibility, hydration, and what the Content Security Policy blocks. They are not in
  `make check`, which runs each time Claude stops, and in a CI workflow that installs no
  browser
- **Proof:** All passed on 2027-01-01, on macOS in the sandbox and on Linux in CI. In the
  sandbox they failed on three bugs of the page, and passed once those were fixed
- **Misses:** Browsers other than Chromium; the contrast of text over a gradient, as on
  the cards, which axe cannot decide; and whatever Claude breaks without running them. In
  the sandbox, Chromium runs in one process, which no reader's browser does

### Ruleset on `main`, in the repository's settings on GitHub

- **Why:** A broken page online. `.github/workflows/deploy.yml` deploys whatever reaches
  `main` and tests nothing, so the gate is here: a pull request, with the checks `check`
  and `e2e` passed on a branch that is up to date. The template's survey on CI advises a
  ruleset for a public repository
- **Proof:** Active since 2027-01-01, when the first pull request was merged with both
  checks passed. It has refused nothing yet
- **Misses:** A deploy from a laptop, and a change made in Cloudflare's dashboard. Whoever
  administers the repository can switch it off, and no file here shows that. Nobody else
  has to approve. Nothing looks at the site after a deploy
- **Needs:** On GitHub, this ruleset without anyone who may bypass it, and only rebase
  merges, which keep the checked commit messages. Also the environment `production`, for
  `main` only, with the secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. The
  token ends after a year, and deploys then fail until there is a new one. A renamed
  check must be renamed in the ruleset too, or no pull request can be merged

### Format hook, `.claude/hooks/format.ts`

- **Why:** A mistake found only at the gate, long after the edit that made it.
  Anthropic advises a hook for what must happen every time
- **Proof:** The template's tests. `make harness-check` runs it once here
- **Misses:** A file written by a shell command, which the gate then catches. What
  only the gate applies: options for Prettier anywhere but in `.prettierrc.yaml` at the
  root, and markdownlint's configuration in JavaScript. In a linked worktree it uses
  the tools and options of the directory that the session started in, without those
  for some paths, and it leaves oxlint to the gate

### Stop hook, `.claude/hooks/stop-check.sh`

- **Why:** An agent that finishes on a red gate. Anthropic's advice, as above
- **Proof:** The template's tests. Seen here on 2027-01-01: Claude stopped while tools
  were missing, and the hook reported the failed `make check`
- **Misses:** It reports a failure once per tree and then lets go. A crash or a
  timeout lets go too. It runs after a commit, not before. It checks the worktree that
  Claude is in, and not those of its subagents

### Commit message hook, `.githooks/commit-msg`

- **Why:** Commit messages that drift from one format, and lines that credit an AI.
  The maintainer's decision
- **Proof:** The template's tests. `make harness-check` runs it twice here
- **Misses:** A clone where `make setup` has not run, `--no-verify`, and whether
  the message is true

### Self-check, `scripts/harness/self-check.ts`

- **Why:** Hooks that stopped working without a word, a conflict marker left by an
  update, a path in `AGENTS.md` that no longer exists
- **Proof:** The template's tests
- **Misses:** Whether Claude Code calls the hooks at all

### CI, `.github/workflows/ci.yml`

- **Why:** A push that passed only on the machine it came from, or never ran the
  gate
- **Proof:** It ran and passed on 2027-01-01. It has refused nothing yet
- **Misses:** macOS: it runs on Linux only, where Bash accepts syntax that Bash 3.2
  does not have

### Dependabot, `.github/dependabot.yml`

- **Why:** Actions pinned to a commit that nobody moves
- **Proof:** None yet in this project
- **Misses:** npm packages, and the tools in `scripts/harness/tools.ts`

## Sensors, inferential

### Skill `review-change`, in `.claude/skills/`

- **Why:** What no program can judge: whether the change is what was asked for, and
  bugs that no test plants
- **Proof:** None yet in this project
- **Misses:** Claude can forget to use it, although `AGENTS.md` says when, and it
  chooses the level, which can be too low
- **Needs:** the [mattpocock-skills](https://github.com/mattpocock/skills) plugin for one
  of its reviews. Without it, the skill uses `/code-review` alone

## Keeping it true

- A control is added when a mistake repeats, and removed when its reason is gone.
- With each new default model, run `/doctor prompt-audit`, which looks for
  instructions that are outdated or contradict each other, and ask of every guide
  whether it is still needed. A guide assumes something that a model cannot do,
  and that goes stale.

## Left out, until

- **A Dockerfile:** the project ships an image. The template's survey on Docker has
  one to start from.
- **A secret scanner of our own:** the repository becomes private. While it is public,
  GitHub scans it and refuses a push with a known kind of secret, for free.
- **An agent that cleans up on a schedule:** the same clean-up is asked for a third
  time, and somebody will read its pull requests. Each run uses up the plan.
- **Agents that work for hours with nobody watching:** a container or a machine of their
  own. Until then the Stop hook runs the code they wrote with the user's own rights.
- **Skills or subagents of this project's own:** the same procedure is asked for a
  third time.
