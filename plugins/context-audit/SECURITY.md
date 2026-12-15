# Security and privacy

All plugins are full-trust BB extensions, not sandboxes. They inherit BB's
thread authorization boundaries. No credentials are requested by these plugins.
Do not enter secrets in evidence references or attach private transcripts to issues.

Task Evidence validates bounded payloads and requires evidence for checked status;
that is a reference check, not verification. References remain plain text and are
never executed. Stored criteria may contain private task details. Context Audit
does not persist snapshots or return event text. Cursor Controls queues additional
agent turns and stores bounded reports; read its own privacy documentation.

Supply-chain risk remains: BB and dependencies are trusted code. Development
installs ignore lifecycle scripts. Synthetic tests cover schema limits and core
behavior, not resistance to every prompt injection or cross-account attacks.
No compliance, model-accuracy, or security guarantee is claimed.

Report reproducible problems with synthetic inputs. If sensitive, request a
private reporting channel before publishing details in a public issue.
