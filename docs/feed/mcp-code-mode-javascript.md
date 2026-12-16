---
title: "MCP Code Mode: let the model write JavaScript instead of calling tools one by one"
description: Code Mode turns MCP tools into a typed API that the model programs against inside a sandbox. Why it works, a JavaScript example, the security model, and a generic reference architecture drawn in Excalidraw.
category: feed
order: 2
date: 2026-12-16
tags: [mcp, code-mode, javascript, architecture, security]
author: Peter Bardenhagen
---

# MCP Code Mode: let the model write JavaScript instead of calling tools one by one

Classic tool calling has a scaling problem. Every MCP tool you connect adds its schema to the model's context, and every step of a task is another round trip: call, wait, read, decide, call again. Connect a few servers with fine-grained tools and the agent spends more tokens reading tool definitions than doing work.

**Code Mode** flips the model. Instead of exposing each tool directly, you present the tools as a typed JavaScript or TypeScript API and give the model one tool: *run this code*.

## Why it works

Cloudflare, who popularised the name, reported that agents handle many more tools, and more complex ones, when tools are presented as a TypeScript API rather than as direct tool calls. Their reasoning is simple: models have read enormous amounts of real code, but only a small set of contrived tool-call examples. ([Cloudflare: Code Mode](https://blog.cloudflare.com/code-mode/))

The gains are biggest when a task chains several calls. Loops, conditions, filtering and error handling happen inside one execution, and only the final result returns to the model. Anthropic explored the same pattern independently in its work on code execution with MCP.

At scale the numbers are striking. Cloudflare's API has over 2,500 endpoints; exposing each as a tool would cost over two million tokens of context, while their Code Mode server collapses it into two tools, `search()` and `execute()`, at roughly 1,000 tokens. ([Cloudflare: Code Mode MCP](https://blog.cloudflare.com/code-mode-mcp/))

## What the model writes

With Code Mode, the model sees one tool whose input is `{ code: string }`, and whose description contains generated types for every upstream tool. It writes something like this:

```js
// Generated API: codemode.github.*, codemode.kanban.*, codemode.deploy.*
async () => {
  const prs = await codemode.github.listPullRequests({ repo: "acme/web", state: "open" });

  // Logic runs in the sandbox, not in the model's context window.
  const stale = prs.filter((pr) => Date.now() - Date.parse(pr.updatedAt) > 3 * 864e5);

  for (const pr of stale) {
    await codemode.kanban.createCard({
      board: "Delivery",
      title: `Review stalled PR #${pr.number}`,
      link: pr.url,
    });
  }

  // Only the summary goes back to the model.
  return { checked: prs.length, flagged: stale.map((p) => p.number) };
};
```

Three tool calls per stale pull request become one execution. The model never sees the full pull request list, only the summary it asked for.

## When to use it

| Use direct tool calls when | Use Code Mode when |
|---|---|
| The tool set is small and fixed | You have many tools or a large API |
| Each task is one or two calls | Calls depend on each other |
| No filtering is needed | Results need looping, branching or shaping |

Cloudflare's own guidance draws the same line: direct calls for simple tasks with a small tool set, Code Mode for composed calls, large catalogues and control flow. ([Cloudflare Docs: Code Mode](https://developers.cloudflare.com/agents/tools/codemode/))

## The security model is the product

Running model-written code is only safe inside a real sandbox. The non-negotiables:

1. **Isolated runtime.** A V8 isolate or a WebAssembly engine such as QuickJS, with no filesystem and no ambient network. Cloudflare's executor blocks outbound `fetch()` and `connect()` by default, so code can reach the outside world only through the approved tools. ([Cloudflare Docs: build a Code Mode MCP server](https://developers.cloudflare.com/agents/model-context-protocol/guides/build-codemode-mcp-server/))
2. **Credentials stay outside.** The sandbox calls tools by name; the gateway injects tokens. Generated code never sees a secret.
3. **Budgets.** Time, memory and call-count limits per execution.
4. **Audit everything.** Log the code, each tool call and the result, so any action can be replayed and explained.
5. **Approval for side effects.** Reads can run freely; writes to production systems pause for a human.

## A generic reference architecture

![Generic MCP Code Mode architecture: clients, MCP gateway, Code Mode sandbox, execution broker, compute nodes and tools](/diagrams/mcp-codemode-architecture.svg)

*Drawn in Excalidraw style. [Download the editable `.excalidraw` file](/diagrams/mcp-codemode-architecture.excalidraw) and open it at [excalidraw.com](https://excalidraw.com) to adapt it.*

Reading it top to bottom:

- **Clients**: chat assistants, an orchestrator and coding agents all speak MCP.
- **MCP gateway**: one front door for discovery, identity and permissions. Each client sees only the tools its role allows.
- **Code Mode sandbox**: the model's JavaScript runs here, isolated, calling typed tool stubs.
- **Execution broker**: every tool call passes through retry, failover, queueing and audit, so a flaky runner or a rate limit never reaches the model as a crash.
- **Compute**: a workstation node for local GPU and developer tools, a server node for always-on runners, and cloud APIs. The broker routes each call to whichever can serve it.
- **Tools**: GitHub, Kanban, deployment, terminal and operations, reachable from any compute node.

## Getting started

- Wrap an existing MCP server so it advertises a single `code` tool, and keep the upstream server unchanged.
- Start with read-only tools until the audit trail is trusted.
- Add the execution broker before you add a second runner; retries belong in infrastructure, not prompts.

> **Want this architecture without building it yourself?** Neocortex provides the governed MCP gateway, sandboxed Code Mode and a resilient execution broker across your own machines and cloud.
> [Explore Neocortex →](https://ntx.marketing.bardenhagen.xyz) · [Book a walkthrough](https://ntx.marketing.bardenhagen.xyz/contact)

## Related

- [MCP and agent skills](/engineering/mcp-and-agent-skills/)
- [Agent tools compared](/agentic/agent-tools/)
- [Diagramming standard](/agentic/diagramming-standard/)
