# Context Audit

**Inspect the available numbers before guessing.** An on-demand snapshot of the
current thread's provider-reported context usage and recent event-type counts.

![Synthetic event sample illustration](assets/demo.gif)

*Synthetic illustration of a bounded metadata sample, not measured usage.*

Expand **Context Audit** beneath a thread header and click **Inspect current
thread**. The JSON view preserves nulls when the provider offers no data.
It displays used context tokens, the context limit, the estimated flag, cost
and currency when supplied, plus event counts from at most 100 latest events.

```mermaid
flowchart LR
  B[Click Inspect] --> U[BB context usage]
  B --> E[Latest 100 event records]
  U --> S[Snapshot]
  E --> C[Count event types only]
  C --> S
  S --> V[Read-only thread panel]
```

The sample is not the thread's full history. Event counts cannot tell you which
files consumed tokens. Current context usage is not cumulative billing usage.
Provider-reported cost is passed through without inventing missing figures or
claiming a billing period. No savings, cache efficiency, or attribution is
inferred. This first version is a diagnostic snapshot, not a full token profiler.

No background polling, storage, message sending, file reads, or model calls are
implemented. The server reads event records through BB but returns type counts,
not their text. The configured BB server and its access controls are trusted.

RPC: `snapshot` accepts `{threadId}`. Install with `--plugin context-audit`.
Requires BB 0.52.0 and SDK 0.6.255. Live provider/UI checks remain unverified.
