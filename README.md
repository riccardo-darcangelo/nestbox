# Nestbox

Ein lokaler, quelloffener Desktop-E-Mail-Client für alle Postfächer. Keine Cloud,
kein Backend: alle Daten bleiben auf dem Gerät. Gebaut mit **Tauri 2** (Rust-Kern)
und **Angular** (Frontend).

## Stack

| Schicht   | Technologie |
|-----------|-------------|
| Shell     | Tauri 2 |
| Kern      | `nestbox-core` (Rust, Edition 2024) — Storage, Mail-Sync, IMAP/SMTP |
| Frontend  | Angular (standalone, Signals) |
| Speicher  | SQLite (rusqlite, WAL + FTS5) |
| Mail      | IMAPS (`imap` + `native-tls`), SMTP (`lettre`), Parsing (`mail-parser`) |
| Secrets   | System-Schlüsselbund (`keyring`) |

## Workspace

```
Cargo.toml              Rust-Workspace (core + src-tauri)
core/                   nestbox-core: die gesamte Logik, UI-unabhängig und getestet
  src/db/               SQLite: Verbindung, versionierte Migrationen, Repositories
  src/mail/             MailSource-Trait, ImapSource, SMTP-Versand, RFC822-Parsing
  src/sync.rs           Sync-Engine (zieht via MailSource in den Store)
  src/secret.rs         SecretStore-Trait (+ In-Memory für Tests)
  tests/                Integrationstests gegen eine Fake-MailSource
src-tauri/              dünne Tauri-Hülle: Commands + Keyring-SecretStore
src/                    Angular-Frontend
assets/logo/            Markenlogo (SVG + WebP)
```

Der Kern hängt nicht von Tauri ab und lässt sich ohne Netzwerk testen:

```bash
cargo test -p nestbox-core
```

## Voraussetzungen

- Node.js (aktuell) und npm
- Rust stable (aktuell) — https://rustup.rs
- Tauri-Systemabhängigkeiten — https://tauri.app/start/prerequisites/

## Entwicklung

```bash
npm install
npm run tauri dev     # Angular (Port 1420) + Tauri-Fenster
npm run start         # nur Frontend im Browser (Demo-Daten)
cargo test -p nestbox-core
```

## Build

```bash
npm run bundle        # Installer unter src-tauri/target/release/bundle
```

Für macOS-Icons einmalig `npm run tauri icon assets/logo/nestbox-logo.svg`.

## Design & Compliance

- Design-Richtung „D": klassisch dunkles Neutral mit GuildNest-nahen Akzenten
  (Cyan `#52E6D2`, Gold `#C7812E`). Farben sind CSS-Variablen, Themes/Akzente/Fonts
  zur Laufzeit anpassbar.
- Barrierefreiheit (BFSG / WCAG 2.2 AA), Datenschutz (DSGVO, externe Inhalte
  standardmäßig blockiert), Security (nur TLS, Secrets im Schlüsselbund, strikte CSP).

## Linux-Pakete

Linux-Installer (`.deb`, `.rpm`, `.AppImage`) müssen auf Linux gebaut werden, nicht auf Windows.

**Automatisch (empfohlen, ohne Linux-Rechner):** Der Workflow `.github/workflows/linux-build.yml`
baut auf Ubuntu und lädt die Pakete als Artefakte hoch. Auslösen per „Run workflow" (Actions-Tab)
oder durch einen Tag `v*`.

**Lokal auf Linux (Ubuntu/Debian):**

```bash
sudo apt-get install -y libwebkit2gtk-4.1-dev libgtk-3-dev \
  libayatana-appindicator3-dev librsvg2-dev libssl-dev libxdo-dev patchelf build-essential file
npm install
npm run tauri build
```

Ergebnis unter `src-tauri/target/release/bundle/` (`deb/`, `rpm/`, `appimage/`).

## Lizenz

GPL-3.0-or-later (vorerst privat, langfristig Open Source geplant).
