# Release checklist

## Automated preparation

Run a frozen dependency install, `bun test`, `bun run typecheck`,
`bb plugin types --check`, and `bb plugin build`. Save verification artifacts
outside the repository. Test a production-only dependency install and build too:
BB Git installs omit dev and optional dependencies and ignore lifecycle scripts.

Do not import old acceptance logs as current evidence. The synthetic suite is
not live end-to-end verification. Mark any manual item below that was not run as
untested in release notes; do not describe this release as production-ready.

## Manual host checks

- In BB 0.52.0, check the thread header with known and unavailable usage.
- With Finder enabled, check Ctrl+B with one visible Finder button, then with
  multiple visible thread headers. No ambiguous workspace should be opened.
- Trigger BB's native compaction in a disposable thread with synthetic rules.
  Check one reminder, same-thread delivery, actual rule reads, and the eventual
  `report-received` state after idle. Also check the thread's real event shape.
- Disable the plugin and ensure subscriptions stop. Already queued reminders
  and old provider-session instructions may remain.

`acceptanceCycle` is a diagnostic RPC that arms native compaction at the selected
thread's next idle event. Use it only in a disposable test thread: it changes
that thread's context. `harnessStatus` reads state; `usage` reads context usage.
All three RPCs take `{ "threadId": "synthetic-thread" }`. Replace the invented
ID with a real authorized test thread when checking a running installation.

## Public package

- Include source, tests, license, lockfile, skills, and documentation only.
- Inspect all tracked files for local paths, real thread IDs, transcripts,
  credentials, usage exports, runtime databases, and leftover template content.
- Obtain approval for the concrete public GitHub destination before upload.
- Commit and tag an immutable release; fix releases with a new tag.
- Marketplace listing is separate; run `bb plugin publish --check` before a
  marketplace submission. A GitHub-only release does not claim store approval.
