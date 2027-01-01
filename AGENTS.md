# AGENTS.md

This file is a map. Detail lives in the files it names, and what the project is
in `README.md`.

## Boundaries

- **Scale:** One maintainer, a small public website, no uptime promise.
  Size every design to this, and say what growth would change the choice.
- Ask before you push, deploy, pay for anything or turn on a metered service.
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

## Where rules are

`.claude/rules/` holds rules for one kind of file or one kind of work each: the
authorities on style in order, and only what no tool checks. Claude Code loads
the matching one when it opens a file. Before you write such a file through a
shell command, read it yourself. Where rules and authorities are silent, match
the surrounding file.

A file there that says that it belongs to the template is not edited here, and
neither is anything in `scripts/harness/`. A change belongs in the template.

### Research

The surveys behind the template's rules and tools are in
[nebula](https://github.com/palebluedot4/nebula/tree/main/docs/research). Look
there before you research a tool or a convention. What matters only to this project
goes in a `research` folder in `docs/`: read `.claude/rules/research.md` before you
write there. What other projects need too belongs in nebula, which everyone can read.
Show the user the text of an issue for it, with no private name and no fact about
this project, its users or its data, and open it only when they agree.

### Exceptions to the checks

A check can be wrong for this project, for example where somebody else decides a name.
Then say which exception you would make, and make it once the user agrees. Keep it
narrow: one line before one directory, and that before the whole project. Write the
reason beside it. For one line, use the comment that the tool has for it, naming the
rule. For more, an update keeps what is in these places:

- TypeScript: `.oxlintrc.json`, under `overrides` for some files or `rules` for all.
  Only `overrides` can change what the template's `overrides` set. For types,
  `tsconfig.app.json`.
- Markdown: a `.markdownlint.jsonc` in the directory, which extends the one at the root.
- Formatting: `.prettierignore`, or `.prettierrc.yaml` for an option of your own
  files, but not for Go, Python, Terraform and shell, which Prettier does not format.
- A whole check, for every language: `project.mk`, as in
  `CHECKS := $(filter-out markdown-lint,$(CHECKS))`. The format hook does not read this,
  and still runs its tools on each file that Claude edits. Nor does CI for `workflow-lint`.

### Departures

Rules of the template that do not apply here, by ID and with the reason. This
list wins.

- None yet.

## Working

- Before calling a change finished, use the `review-change` skill. It picks the
  level, and for a small change that is no review.
  Also important in this project: every claim about the owner, which must be true
  and confirmed by them.
- `docs/harness.md` says why each control on this work exists. Read it before you
  change one.
- Your sandbox cannot write some tracked files, such as those in `.claude/hooks/` and
  `scripts/harness/`: `docs/harness.md` names them. A `git switch` or `git rebase` that
  changes one leaves the old file there, and says "unable to unlink". So ask the user to
  run it, and never commit such a leftover.

## Dependencies

- Before you add or update a package, tool, action, skill or plugin, read
  `.claude/rules/dependencies.md`. It does not load by itself for a command.
- Routine updates need no question.
- Held versions: none.

## Commits

- Conventional Commits, without a scope: `fix: correct a link`.
- A body says why, when the title and the diff do not show it. Otherwise leave it
  out.
- No line credits an AI or a co-author: whoever commits a change answers for it.
- Every claim in a commit message or a document is literally true.
