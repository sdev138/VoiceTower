from __future__ import annotations

import re
from datetime import datetime, timezone
from pathlib import Path

from voicetower_backend.models import ArtifactOut


def _utc_stamp() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")


class WorkspaceError(ValueError):
    """Raised on unsafe or invalid workspace file operations."""


class AgentWorkspace:
    """Sandboxed per-agent filesystem managing MEMORY.md, CHANGELOG.md, and artifacts."""

    def __init__(self, root_dir: Path) -> None:
        self.root_dir = root_dir.resolve()
        self.root_dir.mkdir(parents=True, exist_ok=True)

    @staticmethod
    def _validate_segment(value: str, label: str) -> str:
        if not value or not re.fullmatch(r"[A-Za-z0-9._-]+", value) or value in {".", ".."}:
            raise WorkspaceError(f"Invalid {label}: {value!r}")
        return value

    def agent_dir(self, mission_id: str, agent_id: str) -> Path:
        m_id = self._validate_segment(mission_id, "mission_id")
        a_id = self._validate_segment(agent_id, "agent_id")
        path = (self.root_dir / m_id / a_id).resolve()
        if not path.is_relative_to(self.root_dir):
            raise WorkspaceError("Resolved workspace path escapes root directory.")
        return path

    def artifacts_dir(self, mission_id: str, agent_id: str) -> Path:
        return self.agent_dir(mission_id, agent_id) / "artifacts"

    def _safe_artifact_path(self, mission_id: str, agent_id: str, filename: str) -> Path:
        clean = filename.strip()
        if not clean or "/" in clean or "\\" in clean or ".." in clean or "\x00" in clean:
            raise WorkspaceError(f"Unsafe artifact filename: {filename!r}")
        if not re.fullmatch(r"[A-Za-z0-9._-]+", clean):
            raise WorkspaceError(
                f"Artifact filename contains disallowed characters: {filename!r}"
            )
        base = self.artifacts_dir(mission_id, agent_id).resolve()
        base.mkdir(parents=True, exist_ok=True)
        target = (base / clean).resolve()
        if not target.is_relative_to(base):
            raise WorkspaceError("Artifact path escapes agent artifacts directory.")
        return target

    def init_agent_workspace(
        self,
        mission_id: str,
        agent_id: str,
        *,
        name: str,
        role: str,
        mission_task: str,
        subtask: str,
    ) -> Path:
        base = self.agent_dir(mission_id, agent_id)
        (base / "artifacts").mkdir(parents=True, exist_ok=True)

        memory_path = base / "MEMORY.md"
        if not memory_path.exists():
            memory_path.write_text(
                (
                    f"# {name} — Memory\n\n"
                    f"**Role:** {role}\n\n"
                    f"## Mission Objective\n{mission_task}\n\n"
                    f"## Assigned Subtask\n{subtask}\n\n"
                    f"## Working Notes\n- Initialized at {_utc_stamp()}.\n\n"
                    f"## Active Directives\n- Follow mission objective and shared priorities.\n"
                ),
                encoding="utf-8",
            )

        changelog_path = base / "CHANGELOG.md"
        if not changelog_path.exists():
            changelog_path.write_text(
                (
                    f"# {name} — Changelog\n\n"
                    f"- [{_utc_stamp()}] **Initialized**: Assigned role *{role}* — {subtask}\n"
                ),
                encoding="utf-8",
            )
        return base

    def read_memory(self, mission_id: str, agent_id: str) -> str:
        path = self.agent_dir(mission_id, agent_id) / "MEMORY.md"
        return path.read_text(encoding="utf-8") if path.exists() else ""

    def write_memory(self, mission_id: str, agent_id: str, content: str) -> None:
        base = self.agent_dir(mission_id, agent_id)
        base.mkdir(parents=True, exist_ok=True)
        (base / "MEMORY.md").write_text(content, encoding="utf-8")

    def append_memory_note(
        self, mission_id: str, agent_id: str, section: str, note: str
    ) -> None:
        current = self.read_memory(mission_id, agent_id).rstrip()
        header = f"## {section}"
        entry = f"- [{_utc_stamp()}] {note.strip()}"
        if header in current:
            parts = current.split(header, 1)
            after = parts[1]
            next_section_idx = after.find("\n## ")
            if next_section_idx != -1:
                updated = (
                    parts[0]
                    + header
                    + after[:next_section_idx].rstrip()
                    + "\n"
                    + entry
                    + "\n"
                    + after[next_section_idx:]
                )
            else:
                updated = f"{parts[0]}{header}{after.rstrip()}\n{entry}\n"
        else:
            updated = f"{current}\n\n{header}\n{entry}\n" if current else f"{header}\n{entry}\n"
        self.write_memory(mission_id, agent_id, updated)

    def read_changelog(self, mission_id: str, agent_id: str) -> str:
        path = self.agent_dir(mission_id, agent_id) / "CHANGELOG.md"
        return path.read_text(encoding="utf-8") if path.exists() else ""

    def append_changelog(
        self, mission_id: str, agent_id: str, action: str, detail: str
    ) -> str:
        base = self.agent_dir(mission_id, agent_id)
        base.mkdir(parents=True, exist_ok=True)
        path = base / "CHANGELOG.md"
        clean_action = action.strip() or "Update"
        clean_detail = " ".join(detail.strip().splitlines())
        line = f"- [{_utc_stamp()}] **{clean_action}**: {clean_detail}"
        existing = path.read_text(encoding="utf-8") if path.exists() else "# Changelog\n\n"
        path.write_text(f"{existing.rstrip()}\n{line}\n", encoding="utf-8")
        return line

    def latest_changelog_line(self, mission_id: str, agent_id: str) -> str:
        content = self.read_changelog(mission_id, agent_id)
        for line in reversed(content.splitlines()):
            stripped = line.strip()
            if stripped.startswith("- "):
                return stripped[2:]
        return ""

    def write_artifact(
        self, mission_id: str, agent_id: str, filename: str, content: str
    ) -> ArtifactOut:
        path = self._safe_artifact_path(mission_id, agent_id, filename)
        path.write_text(content, encoding="utf-8")
        stat = path.stat()
        return ArtifactOut(
            name=path.name,
            content=content,
            updated_at=datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc).isoformat(),
            size_bytes=stat.st_size,
        )

    def read_artifact(self, mission_id: str, agent_id: str, filename: str) -> str:
        path = self._safe_artifact_path(mission_id, agent_id, filename)
        if not path.exists():
            raise FileNotFoundError(f"Artifact not found: {filename}")
        return path.read_text(encoding="utf-8")

    def list_artifacts(
        self, mission_id: str, agent_id: str, include_content: bool = True
    ) -> list[ArtifactOut]:
        base = self.artifacts_dir(mission_id, agent_id)
        if not base.exists():
            return []
        items: list[ArtifactOut] = []
        for path in sorted(base.iterdir(), key=lambda p: p.stat().st_mtime, reverse=True):
            if not path.is_file():
                continue
            stat = path.stat()
            content = path.read_text(encoding="utf-8", errors="replace") if include_content else ""
            items.append(
                ArtifactOut(
                    name=path.name,
                    content=content,
                    updated_at=datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc).isoformat(),
                    size_bytes=stat.st_size,
                )
            )
        return items
