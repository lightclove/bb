<div align="center">

# BB · Community Tools

### Keep the evidence. See the context. Recover the rules.

Four focused, experimental plugins for [BB](https://getbb.app).

**TypeScript · MIT · BB 0.52.0 · SDK 0.6.255**

</div>

| Plugin | What it does | What it does not claim |
| --- | --- | --- |
| [Verdant](plugins/verdant) | Dark theme, file review, hunk navigation and editor links | A standalone IDE |
| [Task Evidence](plugins/task-evidence) | Thread criteria, evidence references, revision checks | Automatic verification of task completion |
| [Context Audit](plugins/context-audit) | Provider usage and a bounded event sample | Token attribution, savings estimates, total billing |
| [Cursor Controls](plugins/cursor-controls) | Finder shortcut, context warnings, rule recovery reminders | Enforced model compliance |

Standalone repositories: [Task Evidence](https://github.com/lightclove/bb-task-evidence),
[Context Audit](https://github.com/lightclove/bb-context-audit), and
[Cursor Controls](https://github.com/lightclove/bb-cursor-controls).

## Install one plugin

```sh
bb plugin install git:https://github.com/lightclove/bb.git@main --plugin verdant
bb plugin install git:https://github.com/lightclove/bb.git@main --plugin task-evidence
bb plugin install git:https://github.com/lightclove/bb.git@main --plugin context-audit
bb plugin install git:https://github.com/lightclove/bb.git@main --plugin cursor-controls
```

Each command installs one plugin. Review BB's trust prompt. Cursor Controls also
has a [standalone repository](https://github.com/lightclove/bb-cursor-controls);
install only one source for that plugin ID. `main` tracks development; these
initial versions are experimental previews, not stable release guarantees.

## A small toolkit, explicit boundaries

```mermaid
flowchart LR
  T[Your BB thread] --> E[Task Evidence]
  T --> A[Context Audit]
  T --> C[Cursor Controls]
  E --> K[Criteria + evidence references in BB storage]
  A --> S[Current usage + latest 100 event types]
  C --> R[Same-thread rule recovery reminder]
```

## Development

Use Bun 1.4.5 or compatible: `bun install --frozen-lockfile --ignore-scripts`,
then `bun test plugins`. For each plugin, run `bun run typecheck`,
`bb plugin types --check`, and `bb plugin build` from its directory.
BB is required for builds. `bun scripts/animations.ts` regenerates the GIFs.

The animations are **synthetic process illustrations**, not screen recordings
or proof of live UI behavior. No real conversations or runtime databases are
included. Tests and builds do not replace live host checks.

See [security and privacy](SECURITY.md) and [verification scope](docs/VERIFICATION.md).
Independent community project; not affiliated with Cursor or the BB maintainers.

## License

[MIT](LICENSE). Dependencies retain their own licenses. No vendored UI components
are included. The host supplies React and BB's SDK runtime.
