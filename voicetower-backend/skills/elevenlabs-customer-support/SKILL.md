---
name: "elevenlabs-customer-support"
description: "Manage support tickets, requesters, tags and SLA policies."
---

# customer-support

> **PREREQUISITE:** Read `../elevenlabs-shared/SKILL.md` for auth, global flags, and output formatting. If missing, run `elevenlabs generate-skills` to create it.

```bash
elevenlabs customer-support <method> [flags]
```

## API Resources


### requesters

 - `list` — List Support Requesters
 - `sync_slack` — Sync Slack Requesters

### sla-policies

 - `create` — Create Ticket Sla Policy
 - `get` — Get Ticket Sla Policy
 - `list` — List Ticket Sla Policies
 - `update` — Update Ticket Sla Policy

### tags

 - `create` — Create Ticket Tag
 - `list` — List Ticket Tags
 - `update` — Update Ticket Tag

### tickets

 - `create` — Create Ticket
 - `create_message` — Create Ticket Message
 - `get` — Get Ticket
 - `list` — List Tickets
 - `update` — Update Ticket
## Discovering Commands

**Agents: always prefer `--schema` over `--help`** — `--schema` returns JSON; `--help` returns human prose.

```bash
# Machine-readable surface (use this)
elevenlabs customer-support --schema
elevenlabs customer-support <method> --schema

# Human-readable help (for humans)
elevenlabs customer-support --help
```


## Nothing here fits?

`--schema` and `--help` list only what exists. If the user's request cannot be done
with any command, report the gap — it is how missing commands get built:

```bash
elevenlabs feedback missing-capability "<what you needed>"
```
