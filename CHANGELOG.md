# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Published release notes are additionally generated from Conventional Commits by the
release workflow.

## [Unreleased]

### Added
- Native Rust core (`nestbox-core`): local SQLite storage with versioned migrations
  and full-text search (FTS5), IMAP (IMAPS) sync, SMTP sending, mail parsing, and
  secret storage via the OS keychain; covered by integration tests.
- Thin Tauri 2 desktop shell exposing the core through typed commands.
- Angular frontend (standalone, zoneless): three-pane mail UI (folders, message
  list, reading pane, composer), plus onboarding and settings.
- Theming engine: light/dark, built-in themes, custom accent color and fonts, all
  switchable at runtime.
- Internationalization with runtime switching: English and German, with Spanish,
  Italian, French and Portuguese prepared. Language is selectable on first run and
  in settings; English is the default.
- Privacy by default: external content and tracking pixels are blocked until loaded.
- Brand logo (SVG + WebP) and application icons.
- Release workflow building Linux (`.deb`, `.rpm`, `.AppImage`) and Windows
  (`.msi`, NSIS `.exe`) installers with automatic versioning.
- AGPL-3.0 licensing with a dual-licensing model, and a contributing guide with CLA.

[Unreleased]: https://github.com/riccardo-darcangelo/nestbox/commits/main
