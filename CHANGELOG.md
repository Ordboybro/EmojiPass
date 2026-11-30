# Changelog

## Unreleased — current main

- Corrected the entropy estimate to count generated tokens rather than UTF-16 code units in emoji passwords.
- Rejected unsupported random-index ranges.
- Added four dependency-free generator regression tests to CI.

## 2.0.0 — 2026

- Redesigned responsive interface.
- Added cryptographically secure random index selection with rejection sampling.
- Added configurable character categories, emoji mode and ambiguous-character exclusion.
- Added entropy estimate and strength indicator.
- Added quick password generation and session-only history.
- Added local settings persistence and reset.
- Added clipboard fallback and keyboard generation shortcut.
- Added accessibility and reduced-motion support.
- Added automated static QA and HTML smoke checks.

## 1.x

Earlier versions focused on the initial client-side password generator and core browser functionality.
