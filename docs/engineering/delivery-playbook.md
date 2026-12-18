---
title: Delivery playbook
description: A repeatable workflow for lightweight pull-request checks, independent review, reliable agent queues and verified releases.
category: Engineering
---

# Delivery playbook

Start here when you need to move a change from an issue to production without confusing a healthy branch, a completed worker job and a verified release. Use the same process whether a person or an agent did the work. Choose controls for the risk of the change, not the number of people or agents available.

## 1. Frame and assign the change

Write the outcome, observable acceptance criteria, excluded scope and risk in the issue. For architecture, data or access changes, link the decision record and migration or rollback plan. Give parallel workers separate branches and write scopes. Agree shared interfaces first and serialize merges that affect the same base or contract.

Start one worker on one bounded issue. Expand only after it proves it can read the repository, respect permissions, and create a reviewable PR. Report a worker as available only when its heartbeat is fresh, its capabilities match, and it has an unclaimed slot; static configuration is not evidence of health. Claim each job idempotently with a deadline or lease. Show `queued`, `running`, `failed` and `PR opened` separately. A job exit code or an abandoned branch is not a PR. Before retrying an ambiguous result, check the branch, PR, and claim so two workers do not repeat the same work.

## 2. Keep pull-request feedback fast

| Lane | Trigger | Evidence |
|---|---|---|
| PR quick checks | Each changed head | Run focused tests for changed behaviour, relevant lint/type checks, and every required security or repository gate. Match the scope and risk. |
| Full assurance | On demand, after merge, or on a schedule | Run the broader integration and E2E suites against an exact commit in an appropriate environment. Record omissions and failures. |
| Release verification | An authorized release candidate | Verify the exact build, schema and configuration readiness, approval, smoke checks, and recovery path. |

For an install or build failure, reproduce the exact commit on the declared runtime and lockfile. Start at the first actionable error: install, generated types, lint/type checking, build, or runtime smoke. Distinguish source errors from host memory, network, or capacity failures. Compare against the same baseline and environment before changing dependencies. Do not silence errors or rewrite a lockfile to make a result appear green.

## 3. Review and land the exact head

Read the real diff, including ownership, data access and failure paths where relevant. Use a reviewer independent of the author and keep human-only gates human. Recheck the base, head SHA, required checks, and outstanding reviews before merge. Changes after review need fresh evidence. Mechanical conflicts can be repaired; escalate semantic conflicts in auth, billing, migrations and release controls instead of guessing.

A held or draft PR stays out of the merge queue until its blocker is resolved. A skipped, pending, cancelled or unavailable required check is not a pass. No reported rollout evidence means no release claim.

## 4. Release and verify

1. Record the target environment, exact approved SHA/artifact, previous healthy deployment and how to roll it back.
2. Compare current database schema and migration ledger with the candidate. Use separately authorized migrations where required; use additive and backward-compatible changes when possible. After an uncertain result, re-read the schema and ledger before retrying.
3. Build and validate the candidate. A merge, a successful preview or a staging build on another SHA is not proof of production readiness.
4. Deploy only the approved artifact. Confirm the live SHA or version, then exercise the critical path. For high-risk changes, include a denied-access case and a check that old data still works.
5. Record the resulting deployment, checks performed, residual risks, recovery steps and owner. If the smoke check fails, use the approved rollback or fix-forward decision, not an unreviewed retry.

## 5. Leave reusable evidence

In the PR and release record, record the issue, approved scope, exact head and base, reviewer, commands and outcomes, skipped checks, migration state, deployment or rollback references, and the next responsible person. Use the [copyable change evidence template](https://github.com/peterjbardenhagen/agentic-baseline/blob/main/templates/change-evidence.md) to keep the record consistent. Keep credentials, tokens, and customer data out of logs and evidence. Update the relevant skill or standard when a failure exposes a repeatable improvement.

Next: [Git workflow](git-workflow.md), [CI/CD reference](ci-cd.md), [Agentic SDLC](../agentic/sdlc.md), and [Architecture decision records](../decisions/README.md).
