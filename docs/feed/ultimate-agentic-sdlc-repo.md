---
title: "What the ultimate agentic SDLC repository looks like in 2026"
description: A checklist of everything a GitHub repository needs when agents write much of the code, and an honest score of where the Agentic Baseline stands today.
category: feed
order: 3
date: 2026-12-16
tags: [agentic-sdlc, github, governance, review]
author: Peter Bardenhagen
---

# What the ultimate agentic SDLC repository looks like in 2026

When agents write a growing share of the code, the repository stops being just storage. It becomes the control plane: it tells agents how to work, limits what they can touch, and proves that what they shipped is safe. This is the checklist we hold the Agentic Baseline to, and our own score against it.

## The eight layers

### 1. Instructions agents actually read
A canonical `AGENTS.md` with exact commands, boundaries and a definition of done, bridged to tool-specific files. AGENTS.md is now an open standard under the Linux Foundation's Agentic AI Foundation. ([Addy Osmani](https://addyosmani.com/agents/15-agents-md/))

**Baseline:** ✅ `AGENTS.md`, `CLAUDE.md`, Copilot instructions, Cursor rules.

### 2. Reusable skills and specialist agents
Packaged `SKILL.md` capabilities and role agents (architect, developer, reviewer, security), so agents do not reinvent procedures each time.

**Baseline:** ✅ 33 skills in `agents/skills/`, four role agents in `.github/agents/`.

### 3. Spec-driven work
A mission, tech stack and per-initiative specs that agents plan from, so work starts from intent rather than a one-line prompt.

**Baseline:** ✅ `specs/` and the spec-driven development guide.

### 4. Rules agents cannot bypass
Rulesets on `main`, required reviews that dismiss on new pushes, CODEOWNERS on workflows and instruction files, signed commits, and a merge queue whose checks listen to `merge_group`. ([GitHub Docs](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue))

**Baseline:** ✅ rulesets, CODEOWNERS, `merge_group` in CI. ⚠️ The shipped ruleset blocks destructive actions; a full `main` protection ruleset (reviews, required checks, merge queue) is documented but should ship as importable JSON too.

### 5. Supply-chain security
Secret scanning, CodeQL, dependency review, SBOM, SLSA provenance, OpenSSF Scorecard, and pinned actions.

**Baseline:** ✅ gitleaks, CodeQL, dependency review, SBOM, SLSA, Scorecard, Dependabot and Renovate.

### 6. Tool access with least privilege
An `.mcp.json` listing approved servers, scoped tokens, and no production credentials in agent environments. For large tool sets, Code Mode behind a gateway. ([Cloudflare](https://blog.cloudflare.com/code-mode-mcp/))

**Baseline:** ✅ `.mcp.json`, MCP guide, Context7. ⚠️ Add a per-server allowlist with the scopes each needs.

### 7. Evaluation, not vibes
Benchmarks that show whether a change to instructions or skills made agents better or worse.

**Baseline:** ✅ `evals/` exists. ⚠️ Wire a small eval suite into CI so instruction changes are measured.

### 8. Agents that finish the job
Agent PRs that fix their own failing checks and conflicts, with humans approving the final diff. GitHub's Agent Merge now does this in the cloud. ([GitHub changelog](https://github.blog/changelog/2026-10-28-agent-merge-watches-and-fixes-pull-requests-in-the-cloud))

**Baseline:** ✅ auto-merge skill and Dependabot auto-merge. See [GitHub Agent Merge](/feed/github-agent-merge/) for safe settings.

## The scorecard

| Layer | Status |
|---|---|
| Instructions | ✅ Strong |
| Skills and agents | ✅ Strong |
| Spec-driven work | ✅ Strong |
| Unbypassable rules | ⚠️ Ship a full `main` ruleset JSON |
| Supply chain | ✅ Strong |
| Tool access | ⚠️ Add a per-server allowlist |
| Evaluation | ⚠️ Run evals in CI |
| Finishing the job | ✅ Good |

## Next on the roadmap

1. Importable `main` protection ruleset with required checks and merge queue.
2. MCP server allowlist with token scopes.
3. Eval smoke test on every change to `AGENTS.md` or `agents/skills/`.
4. `llms.txt` so agents can discover the documentation quickly (added with this post).

> **Need this across dozens of repositories, not one?** Neocortex applies these controls portfolio-wide and runs the agents for you.
> [Explore Neocortex →](https://ntx.marketing.bardenhagen.xyz) · [Get in touch](https://ntx.marketing.bardenhagen.xyz/contact)

## Related

- [Ultimate agentic harness roadmap](/agentic/ultimate-agentic-harness-roadmap/)
- [Agentic SDLC](/agentic/sdlc/)
- [GitHub recommendations 2026](/engineering/github-recommendations-2026/)
