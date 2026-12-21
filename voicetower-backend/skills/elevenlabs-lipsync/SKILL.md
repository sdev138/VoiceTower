---
name: "elevenlabs-lipsync"
description: "Create and manage lipsync jobs, which re-render the speakers' lip movements in a video to match an audio track."
---

# lipsync

> **PREREQUISITE:** Read `../elevenlabs-shared/SKILL.md` for auth, global flags, and output formatting. If missing, run `elevenlabs generate-skills` to create it.

```bash
elevenlabs lipsync <method> [flags]
```

## API Resources

 - `create` — Create Lipsync Job
 - `delete` — Delete Lipsync Job
 - `get` — Get Lipsync Job
## Discovering Commands

**Agents: always prefer `--schema` over `--help`** — `--schema` returns JSON; `--help` returns human prose.

```bash
# Machine-readable surface (use this)
elevenlabs lipsync --schema
elevenlabs lipsync <method> --schema

# Human-readable help (for humans)
elevenlabs lipsync --help
```


## Nothing here fits?

`--schema` and `--help` list only what exists. If the user's request cannot be done
with any command, report the gap — it is how missing commands get built:

```bash
elevenlabs feedback missing-capability "<what you needed>"
```
