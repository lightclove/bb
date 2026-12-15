# Task Evidence

**Make “done” reviewable.** Keep acceptance criteria beside the thread, attach
evidence references, and distinguish a claim from an explicitly checked item.

![Synthetic criteria progress illustration](assets/demo.gif)

*Synthetic illustration: criteria advance independently. This is not a UI recording.*

Expand **Task Evidence** beneath the thread header. Add a criterion, choose its
status, attach a report or file reference, and save. Refresh discards local edits.
`checked` requires nonblank evidence; the plugin records the reference without
reading or executing it. A person or agent still needs to review that evidence.

```mermaid
flowchart LR
  P[Pending] --> C[Claimed]
  C --> E{Evidence reference?}
  E -->|Yes| K[Checked by editor]
  E -->|No| R[Save rejected]
  K --> V[Review actual evidence]
```

## Limits and storage

Up to 30 criteria per thread; titles up to 160 characters, evidence references
up to 1,000. All states remain editable. Saves use revision checks, serialized
inside one plugin instance; stale edits are rejected rather than merged.
Data lives in BB server plugin KV storage and can include private task details.
There is no automatic file ingestion, command execution, background agent,
external service, or completion certification. Thread access is governed by BB.
Removing an item takes effect on Save. No automatic storage purge is implemented.

RPCs: `read` accepts `{threadId}`; `save` accepts `{threadId, document}` with the
revision returned by `read`. See `core.ts` for bounded schemas.

Install from the collection using `--plugin task-evidence`. Requires BB 0.52.0
and SDK 0.6.255. Live host checks remain separate from synthetic tests.
