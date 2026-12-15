# Verification scope

Automated release checks: synthetic tests, TypeScript, SDK compatibility, BB
builds, collection manifest paths, and public-package inspection.

Manual checks still required before a stable release:

- In a disposable BB thread, add, save, reload, and remove criteria. Test a stale
  save from a second editor and check evidence validation feedback.
- Request an audit with a live provider and compare fields to BB's context view.
- Check keyboard behavior with Finder and a real provider compaction for Cursor
  Controls. Do not use real work threads for diagnostic compaction.

GIFs are generated illustrations, not acceptance evidence. Documentation separates
manual evidence records from verified execution and context usage from billing.
