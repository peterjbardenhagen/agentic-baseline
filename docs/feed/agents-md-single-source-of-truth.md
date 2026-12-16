---
title: "AGENTS.md as the single source of truth for every coding agent"
description: Claude, Copilot, Codex, Cursor and Gemini all read repository instructions. Keep one canonical AGENTS.md, bridge the rest, and keep it short enough to help.
category: feed
order: 4
date: 2026-12-16
tags: [agents-md, standards, context-engineering]
author: Peter Bardenhagen
---

# AGENTS.md as the single source of truth for every coding agent

Every coding agent wants its own instructions file. Left alone, a repository grows `CLAUDE.md`, `.cursorrules`, `.github/copilot-instructions.md` and `GEMINI.md`, each slightly different, each slowly going stale. Agents then follow whichever version they happen to read.

## The standard

`AGENTS.md` is an open Markdown format for giving coding agents project instructions. It came out of a 2025 collaboration between tool makers including OpenAI, Google, Cursor and Factory, and in December 2025 it was contributed to the **Agentic AI Foundation** under the Linux Foundation, alongside the Model Context Protocol. Tens of thousands of open-source repositories now include one. ([Addy Osmani: AGENTS.md](https://addyosmani.com/agents/15-agents-md/))

## One file, bridged outward

The Agentic Baseline keeps `AGENTS.md` canonical. Tool-specific files exist only to point at it or add the little that is genuinely tool-specific:

| File | Role in the baseline |
|---|---|
| `AGENTS.md` | Canonical: commands, conventions, boundaries, definition of done |
| `CLAUDE.md` | Short bridge: "read AGENTS.md", plus Claude-only notes |
| `.github/copilot-instructions.md` | Bridge for Copilot |
| `.cursor/` rules | Bridge for Cursor |

Where a tool only reads its own filename, a symlink (`ln -s AGENTS.md CLAUDE.md`) keeps a single source.

## Shorter is better

More instructions are not better instructions. Studies published in 2026 found that a poorly written `AGENTS.md` can slightly *lower* task success and raise inference cost. ([Towards AI: Inside the AGENTS.md era](https://pub.towardsai.net/structuring-codebases-for-coding-agents-inside-the-agents-md-era-619a00f4b771)) What helps:

1. **Exact commands** to install, build, test and lint. Agents run these constantly.
2. **Boundaries**: what must never be done (force-push `main`, edit workflow files, commit secrets).
3. **Definition of done**: tests pass, docs updated, PR opened against `main`.
4. **Pointers, not essays**: link to the style guide or architecture decision records instead of pasting them.

What hurts: aspirational rules nobody follows, long background history, and anything that contradicts what CI actually enforces.

## Keep it honest

Treat `AGENTS.md` like code. Review changes to it, require a code owner for it, and update it in the same pull request that changes a convention. If CI enforces a rule, say so; if it does not, either enforce it or delete the rule.

> **Running agents across many repositories?** Neocortex keeps agent instructions, permissions and tool access consistent across a whole portfolio.
> [Explore Neocortex →](https://ntx.marketing.bardenhagen.xyz)

## Related

- [Agentic engineering practices](/agentic/agentic-engineering-practices/)
- [Ways of working](/agentic/ways-of-working/)
