# Security and privacy boundaries

This plugin provides reminders, not enforcement. It cannot guarantee instruction
retention, detect every injection, or authorize agent actions.

## Data flow

BB lifecycle metadata -> bounded event queries -> plugin KV state -> fixed
same-thread reminder -> existing agent/provider. BB usage metadata -> schema
validated RPC -> React text UI. A matching assistant report -> bounded KV text.
Report text is never executed or interpreted as HTML by the plugin.

The task owner defines requirements. The initial acceptance criteria are passing
synthetic regressions, type checks, a plugin build, and the manual checks in
`docs/RELEASE.md`. No model-quality or injection-resistance percentage is claimed.

## Risk review

Categories follow [OWASP Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/).
These are design observations, not a compliance certification.

| Risk | Control / negative check | Residual limitation |
| --- | --- | --- |
| LLM01 Prompt injection | Reminder contains fixed instructions, no event text; synthetic hostile event data cannot become prompt text. Reminder identifies itself as plugin-generated and preserves existing permissions. | Agents still read untrusted project files; no model injection benchmark has been run. |
| LLM02 Sensitive disclosure | No direct external API or telemetry; synthetic tests use invented IDs and data. Reports are capped at 12,000 characters. | Reports can contain private paths; BB storage and the existing provider remain trusted recipients. No secret redactor is implemented. |
| LLM03 Supply chain | Lockfile, lifecycle scripts disabled during development dependency install, no vendored UI files. | Git installation is full trust. Dependencies and the BB host remain in the trusted computing base. |
| LLM04 Poisoning | No training, fine-tuning, or shared knowledge ingestion. | Project rule files remain untrusted agent inputs (LLM01). |
| LLM05 Output handling | Text stays text; no eval, shell execution, or generated HTML. Test a misleading report without treating it as authorization. | The host agent has its own tools and output-handling responsibilities. |
| LLM06 Excessive agency | Reminder uses the same thread, no spawned agent, no auto-retry; acceptance compaction RPC is explicitly one-shot. | Automatic reminder adds an agent turn per observed event; two distinct provider events may describe one physical compaction. |
| LLM07 Prompt leakage | Plugin includes no secrets or private system prompts. Tests check reminders don't echo event payloads. | It cannot prevent disclosure by the host agent/provider. |
| LLM08 Vector weaknesses | No vector store, embeddings, retrieval index, or cross-user knowledge corpus. | BB's own authorization remains responsible for access to thread RPCs. |
| LLM09 Misinformation | UI calls a report `report-received`; tests verify an unrelated reply cannot advance state. | A fabricated matching report is intentionally accepted syntactically, not independently verified. |
| LLM10 Unbounded consumption | Pages limited to 100, yields every four pages, cursor persisted, duplicate notifications skip queries, failed sends are not retried. Test pagination, concurrent notifications and disposal. | Initial scan may be long; per-event extra turns have no plugin-wide budget cap. Disable plugin to stop future reminders. |

## Reporting issues

Report a reproducible issue with synthetic data and BB/SDK versions. Do not
attach credentials, raw private transcripts, plugin databases, or provider logs.
Use GitHub's private vulnerability reporting if enabled; otherwise ask the
maintainer for a private channel before disclosing sensitive details publicly.
