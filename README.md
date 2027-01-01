# golden-record

Bruce Yeh's personal website.

[![CI](https://github.com/palebluedot4/golden-record/actions/workflows/ci.yml/badge.svg)](https://github.com/palebluedot4/golden-record/actions/workflows/ci.yml)

Not published from here yet: the same page is live at
[palebluedot4.github.io](https://palebluedot4.github.io/), from an older
repository. Issues are welcome; pull requests are not expected.

## Quick start

You need [pnpm](https://pnpm.io/installation), Make and Git, on macOS or Linux.

```sh
git clone https://github.com/palebluedot4/golden-record.git
cd golden-record
make setup
pnpm dev
```

Then open <http://localhost:5173>.

## Development

```sh
make check  # the offline checks, and a build into dist/
make fmt    # format and fix everything in place
make e2e    # browser tests; run make browser first, and after a Playwright update
make help   # everything else
```

The site is React and TypeScript, built by [Vite](https://vite.dev/) into static
files. The checks come from [nebula](https://github.com/palebluedot4/nebula), my
project template, and `make template-update` takes its changes. That and
`make outdated` need [uv](https://docs.astral.sh/uv/).

Conventions, for people and coding agents, are in [AGENTS.md](AGENTS.md). What
Claude Code needs here is in [docs/harness.md](docs/harness.md).

## About the name

The Golden Records on the two Voyager probes introduce humanity to whoever may
find them; a personal website does the same for one person. Each record's cover
[places the Sun among 14 pulsars](https://science.nasa.gov/mission/voyager/golden-record-cover/),
and Voyager 1, which carries one of the two, took the Pale Blue Dot photograph.

## License

Copyright 2027 Bruce Yeh. All rights reserved. The source is public to read, but
no license is granted beyond what GitHub's Terms of Service require. Not mine are
the icons of the profile links, which are from
[Font Awesome Free](https://fontawesome.com/license/free) under CC BY 4.0. The
tooling comes from nebula, which is Apache-2.0.
