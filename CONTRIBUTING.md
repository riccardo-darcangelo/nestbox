# Contributing to Nestbox

Nestbox is licensed under **AGPL-3.0-or-later**. Contributions are welcome.

## Licensing of contributions

Nestbox uses a dual-licensing model: AGPL-3.0 for everyone, plus a separate
commercial/enterprise license offered by the author. To keep that option open,
the project needs the right to relicense contributed code.

By submitting a contribution (pull request or patch) you agree that:

- your contribution is licensed under AGPL-3.0-or-later, and
- you grant Riccardo D'Arcangelo (DARCDESIGN) a perpetual, irrevocable,
  non-exclusive right to also license your contribution under other terms,
  including commercial/proprietary licenses.

Sign off every commit (Developer Certificate of Origin):

```
git commit -s
```

This adds a `Signed-off-by: Your Name <you@example.com>` line certifying you have
the right to submit the code under the terms above.

## Development

See `README.md` for setup, build and test instructions. Keep changes small and
focused, and add a test for non-trivial logic.

## Branching and commit messages

- Work on `develop` (and feature branches off it). `main` is the release branch.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org):
  `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`, `ci:`. They drive the automatic
  version bump at release time, so keep the type accurate.
