# Nestbox

A local, open-source desktop email client for all your mailboxes. No cloud, no
backend: all your data stays on your device. Built with **Tauri 2** (Rust core)
and **Angular** (frontend).

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-333)
![Status](https://img.shields.io/badge/status-early%20development-orange)

> Early development. The native core (storage, IMAP/SMTP, sync) is tested; the
> desktop shell and UI are usable but still evolving.

## Features

- Local-first: mail and settings live in a local SQLite database, nothing is sent to a server you don't control.
- Multiple accounts and mailboxes via IMAP/SMTP.
- Privacy by default: external content and tracking pixels are blocked until you load them.
- Credentials stored in the OS keychain, never in plain text.
- Full-text search over your messages (SQLite FTS5).
- Customizable appearance: light/dark, custom themes, accent color and fonts, all at runtime.
- Built-in internationalization: English and German, with Spanish, Italian, French and Portuguese prepared.
- Accessibility baked in: visible focus, text scaling, reduced-motion support.

## Tech stack

| Layer     | Technology |
|-----------|------------|
| Shell     | Tauri 2 |
| Core      | `nestbox-core` (Rust, edition 2024) — storage, mail sync, IMAP/SMTP |
| Frontend  | Angular (standalone, signals, zoneless) |
| Storage   | SQLite (rusqlite, WAL + FTS5) |
| Mail      | IMAPS (`imap` + `native-tls`), SMTP (`lettre`), parsing (`mail-parser`) |
| Secrets   | OS keychain (`keyring`) |

## Getting started

### Prerequisites

- Node.js (current LTS) and npm
- Rust (stable) — https://rustup.rs
- Platform build tools for Tauri — https://tauri.app/start/prerequisites/
  (Windows: "Desktop development with C++"; Linux: see below.)

### Run in development

```bash
npm install
npm run tauri dev     # Angular dev server (port 1420) + native window
```

Frontend only, in a browser, with demo data (no Rust needed):

```bash
npm run start         # http://localhost:1420
```

### Build

```bash
npm run bundle        # installers under src-tauri/target/release/bundle
```

### Test the core

```bash
cargo test -p nestbox-core
```

## Linux packages

Linux installers (`.deb`, `.rpm`, `.AppImage`) must be built on Linux, not on Windows.

**Locally on Linux (Ubuntu/Debian):**

```bash
sudo apt-get install -y libwebkit2gtk-4.1-dev libgtk-3-dev \
  libayatana-appindicator3-dev librsvg2-dev libssl-dev libxdo-dev patchelf build-essential file
npm install
npm run tauri build
```

## Project structure

```
Cargo.toml              Rust workspace (core + src-tauri)
core/                   nestbox-core: all logic, UI-independent and tested
  src/db/               SQLite: connection, versioned migrations, repositories
  src/mail/             MailSource trait, ImapSource, SMTP, RFC822 parsing
  src/sync.rs           sync engine (pulls via MailSource into the store)
  src/secret.rs         SecretStore trait (+ in-memory for tests)
  tests/                integration tests against a fake MailSource
src-tauri/              thin Tauri shell: commands + keyring SecretStore
src/                    Angular frontend
  app/core/theme/       theming engine (themes, light/dark, fonts)
  app/core/i18n/        lightweight runtime i18n
  app/features/         mail, settings, onboarding
assets/logo/            brand logo (SVG + WebP)
```

## Internationalization

Translations live in `src/app/core/i18n/dict/`. To add or complete a language,
copy the keys from `en.ts` into the target file (e.g. `es.ts`) and translate the
values. Missing keys fall back to English. The language is selectable on first
run and in Settings.

## Branching

- `develop` is the working branch. Do day-to-day work and feature branches here.
- `main` is the release branch. Merge into `main` only when a version is release-ready.

## Continuous integration

Every push to `develop`, every pull request, and a weekly schedule run the **Verify and analyze** workflow
(`.github/workflows/verify-and-analyze.yml`): lint, unit tests, Playwright e2e and CodeQL analysis, in order.
It makes no commits.

## Releases and versioning

The **Release** workflow (`.github/workflows/release.yml`) builds the **Linux**
(`.deb`, `.rpm`, `.AppImage`) and **Windows** (`.msi`, NSIS `.exe`) installers and
publishes them as a GitHub Release.

The next version is derived automatically from the commit history using
[Conventional Commits](https://www.conventionalcommits.org): `feat:` bumps the
minor version, `fix:` the patch version, a `!` or `BREAKING CHANGE` the major
version. The release only creates a tag and injects the version into the build, it
never commits to a branch, so `develop` and `main` stay clean. The changelog for
each release is generated into the GitHub Release notes.

The workflow currently runs **only when started manually** (Actions tab, "Run
workflow"). When you are ready to release on every push to `main`, uncomment the
`push: branches: [main]` trigger in the workflow.

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Note the
dual-licensing model: by contributing you also grant the author the right to
include your changes in the commercial edition (details in CONTRIBUTING).

## License

Nestbox is licensed under the **GNU AGPL-3.0-or-later** (see [LICENSE](LICENSE)).
You may use, modify and distribute it freely; if you distribute it or run it as a
network service, you must make the source of your changes available under the AGPL
as well.

Nestbox is additionally offered under **dual licensing**: a separate commercial /
enterprise license without the AGPL obligations is available from the author
(DARCDESIGN).
