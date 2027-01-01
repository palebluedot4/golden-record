# golden-record

Bruce Yeh's resume website, built with React and TypeScript and served by Cloudflare
Workers.

[![CI](https://github.com/palebluedot4/golden-record/actions/workflows/ci.yml/badge.svg)](https://github.com/palebluedot4/golden-record/actions/workflows/ci.yml)

The site is live at [resume.palebluedot4.dev](https://resume.palebluedot4.dev/). It is
one page, rendered to HTML when it is built, so it can be read without JavaScript.

Issues are welcome; pull requests are not expected.

## Quick start

You need [pnpm](https://pnpm.io/installation), Make and Git, on macOS or Linux.

```sh
git clone https://github.com/palebluedot4/golden-record.git
cd golden-record
make setup
pnpm dev
```

Then open <http://localhost:5173>. The text of the resume is in
[src/content/resume.ts](src/content/resume.ts).

## Development

```sh
make check  # the offline checks, and a build into dist/
make fmt    # format and fix everything in place
make e2e    # browser tests; run make browser first, and after a Playwright update
make help   # everything else
```

A pull request runs the checks and the browser tests, and merging it into `main`
deploys the site. Why it is hosted this way is in
[docs/research/hosting.md](docs/research/hosting.md).

The checks come from [nebula](https://github.com/palebluedot4/nebula), my
project template, and `make template-update` takes its changes. That and
`make outdated` need [uv](https://docs.astral.sh/uv/).

Conventions, for people and coding agents, are in [AGENTS.md](AGENTS.md). What
Claude Code needs here is in [docs/harness.md](docs/harness.md).

## About the name

The Golden Records on the two Voyager probes introduce humanity to whoever may
find them; a resume does the same for one person. Each record's cover
[places the Sun among 14 pulsars](https://science.nasa.gov/mission/voyager/golden-record-cover/),
and Voyager 1, which carries one of the two, took the Pale Blue Dot photograph.

## License

Copyright 2027 Bruce Yeh. All rights reserved. The source is public to read, but
no license is granted beyond what GitHub's Terms of Service require. Not mine are
the icons of the profile links, which are from
[Font Awesome Free](https://fontawesome.com/license/free) under CC BY 4.0. The
tooling comes from nebula, which is Apache-2.0.
