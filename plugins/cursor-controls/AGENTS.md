# Cursor Controls

- TypeScript BB plugin; use Bun for installs and tests.
- Run `bun test`, `bun run typecheck`, `bb plugin types --check`, and
  `bb plugin build` after changes affecting runtime behavior.
- Preserve explicit `report-received` semantics: text matching is not proof of
  actual tool evidence or rule compliance.
- Keep tests and examples synthetic; do not commit runtime state or transcripts.
- Never use the release preparation to compact real work threads or reload the
  owner's active plugin without considering queued reminders and session state.
