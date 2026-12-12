# Routing Desk

A TypeScript support agent reads a ticket, checks the routing guide and suggests a team. A person reviews the tool calls before assigning or rejecting the ticket. All three tickets are fictional and all changes stay in memory.

## Try the review flow

Run from this directory with Node.js 24+. No packages or API keys are required.

```sh
node --test test.mts
node server.mts
```

Open [the local dashboard](http://127.0.0.1:4318). Choose **Suggest team** for T-104. The offline rules produce this trace.

| Tool | Result |
| --- | --- |
| `read_ticket` | I see two payments for the same invoice. Can you check? |
| `routing_guide` | Billing handles invoices and payments. Delivery handles parcels and tracking. Accounts handles sign-in. |
| `propose_route` | Billing |

Choose **Assign to Billing**, then reject the suggestion for T-105. Both decisions appear in history. T-105 stays open. Restart the server to reset the session.

## Use a local language model

Stop the demo server, start Ollama with a locally installed model and run one of the following commands.

```sh
# macOS or Linux
OLLAMA_MODEL=gemma3 node server.mts
```

```powershell
# PowerShell
$env:OLLAMA_MODEL = "gemma3"
node server.mts
```

The planner selects one tool per turn from the accumulated results. Offline mode uses deterministic rules for the sample tickets. Both modes use the same validation and approval code.

## Where the model stops

- [Agent](agent.mts) checks tool names and team values, requires both lookups and limits each proposal to four calls. The planner cannot approve a ticket or change its ID.
- [HTTP server](server.mts) keeps the proposed team on the server. A decision includes the ticket ID, a single-use proposal token and an approve/reject flag. A newer proposal invalidates the previous token.
- [Dashboard](index.html) shows the tool trace and decision history. Refreshing restores pending proposals while the process runs.
- [Tests](test.mts) cover approval, rejection, replay, cross-ticket decisions, unknown tools, premature proposals and runaway loops.

This is a single-user localhost demo. A shared deployment would need authenticated reviewers, durable storage and transactional updates.
