---
title: Agent tools compared
description: How Claude, Gemini and Antigravity, ChatGPT and Codex, DeepSeek, OpenRouter and Ollama fit with the Agentic Baseline, plus the maintainer's favourites.
status: active
last_updated: 2026-12-15
owner: repository-maintainers
---

# Agent tools compared

The baseline is agent-neutral. Pick the tool that fits the task and the data, then let the same contract (`AGENTS.md`), skills, rulesets and review gates govern the work. Capabilities and plans change often, so check each vendor's current documentation before you standardise on one.

## At a glance

| Tool | Best for | Surfaces | Runs locally | Governance notes |
|---|---|---|---|---|
| **Claude** (Claude Code) | Long multi-file changes, refactors and architecture-aware work | Terminal, IDE, desktop, web and API | Client local; models in the cloud | Reads `CLAUDE.md` and `AGENTS.md`; skills, hooks and PR review gates fit the Build and Verify stages |
| **Gemini and Antigravity** (AGY) | Several agents working in parallel, browser-driven checks | Antigravity desktop app, IDE, CLI and SDK | Client local; models in the cloud | Artifact-based verification supports the Verify stage. Google ended consumer access to Gemini CLI on 18 June 2026 in favour of Antigravity |
| **ChatGPT** (Codex) | Sandboxed terminal runs and cloud tasks against GitHub | Codex CLI (open source), IDE extension, cloud and desktop app | Client local; models in the cloud | OS-level sandbox locally; cloud tasks run with network access off by default |
| **DeepSeek** | Low-cost reasoning and coding; open-weight models | Hosted API or self-hosted weights | Yes, when self-hosted | Confirm data residency and terms before sending client data to the hosted API |
| **OpenRouter** | One API key across many models, with routing and fallback | API | No | Useful for cost control and A/B testing models on the same task; treat it as another data processor |
| **Ollama** | Private, offline work with open models | Local runtime and API | Yes | Best for sensitive data, air-gapped demos and fast experiments with no data leaving the machine |

## Choosing by situation

- **Client or regulated data:** run an open model locally with Ollama, or use a provider with an agreement that covers your data. Never paste secrets into any prompt.
- **Large refactor or new feature:** use a terminal or IDE agent on an isolated branch, with tests and a reviewable pull request.
- **Parallel exploration:** run several agents on separate branches and compare the results in review, not in `main`.
- **Second opinion:** ask a different model family to review a diff. Disagreement is a signal to look closer.
- **Cost or model comparison:** route the same prompt through OpenRouter and compare quality, latency and cost.

## Same rules, any agent

1. Every agent reads `AGENTS.md` first.
2. Work happens on a short-lived branch, never on `main`.
3. Tools are scoped: least privilege, no production credentials, no secrets in prompts or MCP configuration.
4. Evidence before confidence: tests, security checks and a human-approved pull request.

## Maintainer's favourites

Peter Bardenhagen's day-to-day picks:

1. **Claude**: the default for building and anything that touches architecture.
2. **Gemini and Antigravity**: parallel agents with visual verification.
3. **ChatGPT and Codex**: second opinions and sandboxed runs.
4. **DeepSeek**: strong value for reasoning and coding; self-hosted for sensitive work.
5. **OpenRouter**: one key for comparing models on the same task.
6. **Ollama**: local and private, for anything client-sensitive.
