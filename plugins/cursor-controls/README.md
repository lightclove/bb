# Cursor Controls for BB

![Synthetic context warning illustration](assets/demo.gif)

*Synthetic process illustration, not a screen recording.*

```mermaid
flowchart LR
  U[Provider usage] --> W[Context warnings]
  C[Compaction event] --> R[Same-thread reminder]
  R --> A[Agent re-reads project rules]
  A --> S[Report received: inspect evidence]
```

An experimental BB plugin for a Finder keyboard shortcut, context usage warnings,
and a reminder to recover project rules after context compaction.

This is an independent community plugin. It is not affiliated with Cursor.

## Features

- **Ctrl+B** clicks the one visible Finder header button. Finder must be enabled.
  With zero or multiple visible buttons, no button is clicked. This integration
  depends on Finder retaining its `aria-label="Finder"` DOM contract.
- A thread header displays context usage and provider-supplied cost when available.
  Usage refreshes every 15 seconds. Warnings appear at 75% and 90%.
- After a supported compaction event, the plugin queues a reminder in the same
  thread to re-read applicable `AGENTS.md` files and recover the current task.
  **This starts an additional agent turn and may consume paid quota.**

The plugin does not install an IDE, language server, terminal, or external account.
Other keyboard shortcuts belong to BB and depend on the host's key bindings.

## Requirements and installation

The release preparation targets BB 0.52.0 and Plugin SDK 0.6.255. Experimental
APIs may change. Development tests require Bun; Git installs use BB's installer.

For a local checkout, install development dependencies with
`bun install --frozen-lockfile --ignore-scripts`, then run `bb plugin build` and
`bb plugin install .`. Review BB's installation prompt before confirming.

Once this repository is public, BB can install its Git URL using
`bb plugin install <repository-url>`. Prefer a version tag for a released build.
Do not reinstall over an existing managed installation; use BB's update flow.

## What the harness means

Newly constructed agent sessions receive a short rule-recovery instruction.
For existing sessions the plugin listens for `thread/compacted` and completed
Codex `contextCompaction` items. It queues one reminder per observed event
sequence, with persistent deduplication during normal operation.

The header shows `unverified`, `requested`, `report-received`, or `failed`.
`report-received` means the reply contained the expected text pattern. It does
**not** validate file reads, rule compliance, correctness, or future behavior.
An agent saying `HARNESS: VERIFIED` is a report to inspect, not a security check.

Delivery failures are recorded without automatic retry. A crash between storing
request state and sending the message may lose the reminder; there is no
transaction spanning storage and BB message delivery. Events older than plugin
activation are ignored, including compactions while the plugin was disabled.
Providers that emit neither supported event shape will not trigger reminders.

History is read in pages of 100 relevant events with a persisted per-thread
cursor. Processing yields after four pages and continues automatically. The
first encounter with a thread can still traverse its relevant history once.
This bounds each page, not the total historical work.

## Data and permissions

The plugin reads thread context usage and event metadata through BB. It stores
per-thread cursors, delivery state, and up to 12,000 characters of the recognized
assistant report in BB plugin storage. Reports can contain private project paths
or task details. The UI polls usage only for mounted thread headers.

No telemetry, direct model API, or external HTTP integration is implemented.
Queued reminders and agent responses use the thread's configured provider.
Their handling follows that provider and BB configuration. Installing a plugin
is a full-trust operation; this plugin is not a sandbox or authorization layer.

To stop it, disable Cursor Controls in BB's plugin settings. Disablement does
not retract reminders already queued. Existing provider sessions can retain
contributed instructions until BB reconstructs them. BB may retain plugin data
and logs after uninstall; review BB's storage controls if removal is required.

## Development and checks

- `bun test` runs synthetic behavioral and boundary tests.
- `bun run typecheck` checks application and test types.
- `bb plugin types --check` checks the SDK pin against the installed BB.
- `bb plugin build` validates and builds the manifest and declared entry points.

Unit fixtures simulate lifecycle events and RPC calls; they do not reproduce a
live provider, Finder's DOM, native keyboard handling, or provider compaction.
See [release checks](docs/RELEASE.md) for remaining manual verification and
[security notes](SECURITY.md) for the trust model and limitations.

The only bundled examples are synthetic; no chat transcripts, usage exports,
private project files, or local runtime storage belong in this repository.

## License

[MIT](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md).
