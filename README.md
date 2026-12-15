# 🛰️ Deadline Radar — Ship-Confidence Triage for Jira

**Codegeist 2026 · Apps for Software Teams · Bonus: Best Agents (Rovo/Assignable)**

> Jira tells you what is due. Deadline Radar tells you what will *actually miss*,
> why, and the single next action that changes it — before standup, not after.

![Deadline Radar](screenshots/01-deadline-radar.png)

## The one mechanic: Context-Debt Risk Score
Every open issue gets an explainable **0–100 risk score** where each point traces
to a real Jira field — no LLM, no black box:

| Signal | Points | Why it matters |
|---|---|---|
| Overdue / due ≤1d / ≤3d / ≤7d | 34 / 28 / 20 / 10 | Time left vs work left |
| Blocked by open issue | 12 each (cap 24) | Hidden dependency chains |
| No update 3d / 7d / 14d | 5 / 10 / 16 | Silent stalls |
| Unassigned | 12 | Nobody owns the outcome |
| Priority Highest→Lowest | 18→0 | Impact if it slips |
| Estimate ≥5 / ≥8 pts | 4 / 8 | Big rocks slip quietly |
| No linked decision/doc | 6 | **Context debt**: "done" is undefined |
| Reopened | 8 | Quality bounce-back |

Bands: **critical ≥70 · at-risk ≥45 · watch ≥25 · healthy <25**.
Roll-up = **Ship-Confidence (0–100)** + overloaded-owner detection +
a ranked **Next-Action Queue** ("Unblock APP-88 first", "Assign an owner today").

**What-if simulator:** unblock / assign / extend / link a doc in simulation and
see ship-confidence move (demo: 51 → 63, +12) *before* touching Jira.

## Surfaces (Forge, not Connect)
- `jira:globalPage` — the Radar board above
- `jira:issuePanel` — per-issue risk + reasons in context
- `rovo:agent` **Deadline Radar** with typed `action` modules
  (`get-deadline-radar`, `simulate-fixes`) — ask *"What will miss this sprint?"*
  in Rovo Chat; the agent must call the action and may not invent keys/dates.

## Architecture
```
Jira REST (asApp, read:jira-work) ─► src/index.js (Forge handlers)
                                        │  normalize fields
                                        ▼
                              src/engine.js  (pure, deterministic)
                              scoreIssue · radar · whatIf
                                        │
              ┌─────────────────────────┼─────────────────────────┐
        Global page UI          Issue panel            Rovo agent actions
```
Locally the identical engine runs on synthetic mock data (`src/mock.js`) —
no Atlassian account needed to verify the logic.

## Run / test (zero install)
```bash
npm test          # 6 tests, node --test
node demo/run.mjs # ranked queue + what-if in terminal
open demo/index.html
```

## Deploy to Forge (developer account required)
```bash
npm i -g @forge/cli && forge login
forge register        # assigns app.id — paste into manifest.yml
forge deploy && forge install   # pick your Jira Cloud dev site
# then: Developer Console → Distribution → enable sharing → installation link for judges
```
Scopes are read-only (`read:jira-work`, `read:jira-user`). No secrets in repo.
Forge LLM is **not** used, so there is no per-call LLM cost.

## Honest limits
- Story-point field id (`customfield_10016`) varies by site; make it configurable.
- Linked-doc detection is stubbed in the REST mapper (Confluence remote links next).
- Custom UI bundle (`static/hello-world/build`) must be built from `demo/` design
  before `forge deploy`; engine + manifest + agent actions are complete.

## Install (judges)

Deadline Radar is deployed to production and installed on our dev site
(pinmedia-dev.atlassian.net, project APP). To try it on your own Jira Cloud
site, use the installation link in the Devpost submission's Additional info.

1. Open the installation link and choose your Jira Cloud site.
2. Approve the read-only scopes (`read:jira-work`, `read:jira-user`).
   Read-only. No egress. No stored data.
3. Open **Deadline Radar** from the Jira Apps menu — the panel scores your
   open issues live and ranks the next-action queue.
4. Or ask Rovo Chat: **"What will miss this sprint?"** — the Deadline Radar
   agent answers from the same engine, with exact issue keys.

### Surfaces

| Surface | Module | What it does |
|---|---|---|
| Jira global page | `jira:globalPage` | Live ship-confidence, counts, next-action queue |
| Issue panel | `jira:issuePanel` | Per-issue risk breakdown |
| Rovo agent | `rovo:agent` | "What will miss this sprint?" in Rovo Chat |
| Rovo skill | `rovo:skill` | Deadline-triage playbook for agents |
| MCP tools | `rovo:mcp` | `get-deadline-radar` + `simulate-fixes` as tools |
| Typed actions | `action` | Deterministic engine, auditable point by point |
