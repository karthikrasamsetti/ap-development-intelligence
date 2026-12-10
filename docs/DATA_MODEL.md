# APDI data model

| Data | Purpose |
| --- | --- |
| `ingestion_snapshots` | Source URL, publisher, collection time, content hash, and saved source text |
| `sources` | Publication details associated with a source URL |
| `review_candidates` | Draft development claims, evidence quotes, and review status |
| `candidate_evidence` | A candidate's exact supporting excerpts linked to saved snapshots |
| `review_audit_events` | Source search leads, editorial decisions, and publication history |
| `developments` | Verified development records used by the dashboard and briefings |
| `daily_briefings` | Saved dated editions with their publication status and source links |
| `apdi_pipeline_executions` and `apdi_agent_runs` | Scheduled or manual execution history and per-snapshot extraction results |

An article's publication date, the collection time, the project's milestone
date, and the briefing date are separate. Record the scope of each figure.
proposed investment is different from reviewed expenditure, and expected jobs
are different from jobs already created. Missing figures remain unset.

A draft may be published after independent evidence supports its specific
identity, location, and milestone. The edition stores the verified wording and
source links at publication time.
