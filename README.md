# golden-record

Bruce Yeh's personal website.

[![CI](https://github.com/palebluedot4/golden-record/actions/workflows/ci.yml/badge.svg)](https://github.com/palebluedot4/golden-record/actions/workflows/ci.yml)

Personal project. Issues are welcome; pull requests are not expected.

<!-- Before the first push: what problem this solves and for whom, in 1 to 3
sentences. If using it now could harm somebody, say so first, in a block that
starts with "> [!IMPORTANT]". -->

## Quick start

You need [pnpm](https://pnpm.io/installation), Make and Git, on macOS or Linux.

```sh
git clone https://github.com/palebluedot4/golden-record.git
cd golden-record
make setup
pnpm dev
```

Then open <http://localhost:5173>.

<!-- The commonest task as commands that can be pasted, with what they print. A
picture or a diagram if it says more than the text. -->

## Development

```sh
make check  # every check
make fmt    # format and fix everything in place
make help   # everything else
```

The checks come from [nebula](https://github.com/palebluedot4/nebula), a project
template, and `make template-update` takes its changes. That and `make outdated`
need [uv](https://docs.astral.sh/uv/).

Conventions, for people and coding agents, are in [AGENTS.md](AGENTS.md). What
Claude Code needs here is in [docs/harness.md](docs/harness.md).

## About the name

The Golden Records on the two Voyager probes introduce humanity to whoever finds them. A personal website does the same for one person.

## License

All rights reserved.
