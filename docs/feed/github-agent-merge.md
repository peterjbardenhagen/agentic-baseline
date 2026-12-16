---
title: "GitHub Agent Merge: let Copilot unblock your pull requests, safely"
description: Agent Merge watches a pull request and fixes failing workflows and merge conflicts in the cloud. Here is how to pair it with auto-merge, a merge queue and rulesets so speed never bypasses review.
category: feed
order: 1
date: 2026-12-16
tags: [github, copilot, merge-queue, governance]
author: Peter Bardenhagen
---

# GitHub Agent Merge: let Copilot unblock your pull requests, safely

Most pull requests do not stall on hard problems. They stall on chores: a lint job that fails after a rebase, a lockfile conflict, a flaky test that needs one fix. GitHub's **Agent Merge** takes those chores off your plate.

## What Agent Merge does

Agent Merge is part of Copilot in the cloud. You turn it on from the pull request's merge box with **Watch and fix**, then choose what Copilot may fix: failing GitHub Actions workflows, merge conflicts, or both. When one of those blockers appears, Copilot starts work in a cloud development environment and pushes a fix to the branch. It can also be switched on by default for every pull request you open, from your Copilot settings. ([GitHub changelog, 28 October 2026](https://github.blog/changelog/2026-10-28-agent-merge-watches-and-fixes-pull-requests-in-the-cloud))

Two limits matter for planning:

- It needs the repository's **Enable automations** Copilot policy.
- It does not support stacked pull requests or pull requests opened from a fork.

GitHub is explicit that it gets a pull request ready to merge; it does not replace your review or the repository's merge requirements. ([GitHub Docs: About Agent Merge](https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/watch-and-fix-pull-requests))

## The risk: fixes that nobody reviewed

Agent Merge combines with **auto-merge**. That is the point, and also the trap. If auto-merge is on and the only required gate is "checks pass", a fix pushed by Copilot can land without a human ever reading it.

The answer is not to avoid Agent Merge. It is to make sure the repository's rules, not the agent, decide what merges.

## The Agentic Baseline setup

| Layer | Setting | Why |
|---|---|---|
| Ruleset on `main` | Require a pull request, at least one approval, and **dismiss stale approvals on new pushes** | A Copilot fix after approval resets the approval, so a person sees the final diff |
| Required checks | CI, CodeQL, dependency review, gitleaks | Agent fixes must pass the same gates as human code |
| Merge queue | On, with the CI workflow listening to `merge_group` | Each PR is re-tested against the latest `main` before it lands |
| CODEOWNERS | Owners required for `.github/workflows/**`, rulesets and `AGENTS.md` | Agents must never quietly change the rules they run under |
| Agent Merge scope | "Failing workflows" and "merge conflicts" only | Fixing blockers is fine; widening scope is a new task with a new review |

The baseline's CI workflow already triggers on `merge_group`. If your required checks run on GitHub Actions, that trigger is mandatory: without it the queue waits for a status that never arrives. ([GitHub Docs: managing a merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue))

## A sensible rollout

1. **Start on low-risk repositories**: docs sites, internal tools.
2. **Turn on Watch and fix per pull request** before making it the default.
3. **Track two numbers**: time from approval to merge, and how often an Agent Merge fix needs a second human change.
4. **Make it the default** once the second number is near zero.

## The bigger picture

Agent Merge is one agent in a delivery system. The hard part is the system around it: which agent may touch which repository, which runner it uses, how failures retry, and how every action is audited. That orchestration layer is what Neocortex is built for.

> **See it running across a whole portfolio.** Neocortex connects coding agents, GitHub, Kanban and deployment behind one governed gateway.
> [Explore Neocortex →](https://ntx.marketing.bardenhagen.xyz) · [Talk to us about your setup](https://ntx.marketing.bardenhagen.xyz/contact)

## Related

- [Git workflow](/engineering/git-workflow/)
- [GitHub standards](/engineering/github-standards/)
- [Agent tools compared](/agentic/agent-tools/)
