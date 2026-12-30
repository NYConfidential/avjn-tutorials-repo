# R01 · Official documentation inventory

Access and inventory recorded 2026-12-30T07:22+00:00. This working inventory distinguishes relevant passages checked during research from discovery indexes and retrieved candidates. Product UI behavior comes from published documentation. Account-level evidence is pending.

## Scope and changes affecting the course

- OpenAI’s December 14, 2026 migration notice places former Work features in the ChatGPT composer for eligible experiences. Codex remains a distinct desktop surface. Actual rollout and role state depend on the workspace.

- The API guide for Evals documents migration. Later teaching needs a worked migration, including the legacy product status and the replacement lifecycle.

- Work Cloud with local computer access uses cloud coordination and separately controlled local execution. Setup guidance must check eligibility, policy precedence, device availability and returned data handling.

- The course will teach documented behavior and defensive engineering with synthetic fixtures. Live account UX, plan entitlements, model availability, and current SDK releases must be rechecked when writing and validating each batch.

## Capability records

| ID | Capability | Source and section | Applicability |
| --- | --- | --- | --- |
| UI-01 | Choose the surface after the Chat and Work rollout | [chat/whats-new/chat-and-work](https://learn.chatgpt.com/docs/whats-new/chat-and-work.md), [chat/use-chatgpt-for-work](https://learn.chatgpt.com/docs/use-chatgpt-for-work.md) · Choose how long ChatGPT thinks | Rollout, plan, role and client |
| UI-02 | Select reasoning effort and verify capability | [chat/whats-new/chat-and-work](https://learn.chatgpt.com/docs/whats-new/chat-and-work.md), [api/reasoning](https://developers.openai.com/api/docs/guides/reasoning.md), [api/latest-model](https://developers.openai.com/api/docs/guides/latest-model.md) · Choose how long ChatGPT thinks | Model, plan, usage allowance and enabled tools |
| UI-03 | Identify the executor before using a path | [chat/environments/modes](https://learn.chatgpt.com/docs/environments/modes.md), [chat/enterprise/cloud-local-access](https://learn.chatgpt.com/docs/enterprise/cloud-local-access.md) · Before and after enabling local computer access with Work Cloud | Desktop client, connected computer, policy and rollout |
| UI-04 | Read back the deliverable from its destination | [chat/artifacts-viewer](https://learn.chatgpt.com/docs/artifacts-viewer.md), [chat/projects](https://learn.chatgpt.com/docs/projects.md) · Create files for review | Cloud/local storage, project permissions and provider access |
| CTX-01 | Trace where retained information is sourced | [help/memory](https://help.openai.com/en/articles/8590148-memory-in-chatgpt), [help/privacy](https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt) · Sources and Temporary chat | Account rollout, settings, workspace controls and retention policy |
| CTX-02 | Verify project boundaries with synthetic sources | [help/projects](https://help.openai.com/en/articles/10169521-projects-in-chatgpt), [chat/projects](https://learn.chatgpt.com/docs/projects.md) · Add context to guide responses; Project memory; Share a project | Plan, workspace sharing and project scope |
| CTX-03 | Design a task contract with evidence and exclusions | [chat/use-chatgpt-for-work](https://learn.chatgpt.com/docs/use-chatgpt-for-work.md), [chat/agent-configuration/agents-md](https://learn.chatgpt.com/docs/agent-configuration/agents-md.md) · What to try first; Layer project instructions | Available context and applicable guidance |
| ART-01 | Constrain and validate a deep research task | [help/research](https://help.openai.com/en/articles/10500283-deep-research-in-chatgpt), [chat/browser](https://learn.chatgpt.com/docs/browser.md) · Select a data source; Download and review your results | Plan limits, workspace role and enabled sources |
| ART-02 | Audit a generated table against a fixture | [chat/artifacts-viewer](https://learn.chatgpt.com/docs/artifacts-viewer.md), [help/projects](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) · Create files for review; Add files | Supported formats, storage and access |
| ART-03 | Use browser sessions with scoped access | [chat/browser](https://learn.chatgpt.com/docs/browser.md), [chat/chrome-extension](https://learn.chatgpt.com/docs/chrome-extension.md) · How the cloud browser works; Privacy and browser data | Client, sign-in and policy |
| ART-04 | Verify Computer Use on a disposable document | [chat/computer-use](https://learn.chatgpt.com/docs/computer-use.md), [chat/windows/windows-app](https://learn.chatgpt.com/docs/windows/windows-app.md) · Set up Computer Use; Permissions and approvals | Operating system, permissions, foreground limits and policy |
| EXT-01 | Inventory an existing GPT and verify migration eligibility | [help/gpts](https://help.openai.com/en/articles/8554397-creating-and-editing-gpts) · Create a GPT; GPT configuration options | Plan and workspace permissions |
| EXT-04 | Replace a legacy custom action and verify parity | [Enterprise GPT migration guide](https://learn.chatgpt.com/docs/migrate-custom-gpts) · What transfers to a plugin; Review workspace permissions | Eligible Enterprise workspace, migration rights and replacement integration permissions |
| EXT-02 | Verify the account and repository behind a connected app | [help/github](https://help.openai.com/en/articles/11145903-connecting-github-to-chatgpt), [chat/build-plugins](https://learn.chatgpt.com/docs/build-plugins.md) · Connect GitHub; Build plugins | OAuth consent, organization policy and selected repositories |
| EXT-03 | Test triggering and tool use before packaging a skill | [chat/build-skills](https://learn.chatgpt.com/docs/build-skills.md), [plugins/build/skills](https://developers.openai.com/plugins/build/skills.md), [chat/custom-prompts](https://learn.chatgpt.com/docs/custom-prompts.md) · Write SKILL.md; Define the workflow boundary; Test the skill | Supported host and tool permissions |
| CX-01 | Install, authenticate and verify CLI and IDE identity | [chat/codex/cli](https://learn.chatgpt.com/docs/codex/cli.md), [chat/auth](https://learn.chatgpt.com/docs/auth.md), [chat/ide](https://learn.chatgpt.com/docs/ide.md) · Getting started; Authentication | Client version, OS, plan or API account |
| CX-02 | Choose between interactive controls and codex exec | [chat/developer-commands](https://learn.chatgpt.com/docs/developer-commands.md), [chat/codex/cli](https://learn.chatgpt.com/docs/codex/cli.md) · CLI flags; Slash commands | CLI version; supported authentication and models |
| CX-03 | Distinguish profiles, project guidance and policy | [chat/config-file/config-basic](https://learn.chatgpt.com/docs/config-file/config-basic.md), [chat/config-file/config-advanced](https://learn.chatgpt.com/docs/config-file/config-advanced.md), [chat/agent-configuration/agents-md](https://learn.chatgpt.com/docs/agent-configuration/agents-md.md) · Profiles; How Codex discovers guidance | Client version, trusted directory and managed requirements |
| CX-04 | Diagnose blocked actions without weakening policy | [chat/agent-approvals-security](https://learn.chatgpt.com/docs/agent-approvals-security.md), [chat/agent-configuration/rules](https://learn.chatgpt.com/docs/agent-configuration/rules.md), [chat/config-file/config-reference](https://learn.chatgpt.com/docs/config-file/config-reference.md) · Sandbox and approvals; Test a rule file | OS, workspace trust and managed policy |
| CX-05 | Create and verify a disposable worktree | [chat/environments/git-worktrees](https://learn.chatgpt.com/docs/environments/git-worktrees.md), [github/worktrees](https://git-scm.com/docs/git-worktree) · Worktree creation and shared data | Git repo and local parent directory |
| CX-06 | Publish and verify a reusable cloud environment | [chat/environments/cloud-environments](https://learn.chatgpt.com/docs/environments/cloud-environments.md), [chat/environments/local-environment](https://learn.chatgpt.com/docs/environments/local-environment.md) · Environment setup and permissions | Git provider, network/secrets, role and runtime |
| CX-07 | Reconcile differences between local tests and CI | [chat/code-review](https://learn.chatgpt.com/docs/code-review.md), [chat/environments/git-worktrees](https://learn.chatgpt.com/docs/environments/git-worktrees.md) · Local review and pull request review | Repository access, CI, protected branches |
| OR-01 | Split read-only investigations and reconcile results | [chat/agent-configuration/subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents.md) · Triggering subagent workflows; Choosing models and reasoning | Client, account availability, model and usage |
| OR-02 | Distinguish active work, schedules and supported events | [chat/dots/tasks-and-memory](https://learn.chatgpt.com/docs/dots/tasks-and-memory.md), [chat/dots/controls](https://learn.chatgpt.com/docs/dots/controls.md), [chat/automations](https://learn.chatgpt.com/docs/automations.md) · Assigned work; Recurring tasks; Event monitoring | Eligibility, connected sources, online local host if needed |
| OR-03 | Design a reviewed programmatic Codex workflow | [chat/codex-sdk](https://learn.chatgpt.com/docs/codex-sdk.md), [chat/app-server](https://learn.chatgpt.com/docs/app-server.md) · Session integration and App Server protocol | SDK/runtime versions and supported auth |
| API-01 | Submit and inspect a Responses request | [openai/quickstart](https://developers.openai.com/api/docs/quickstart.md), [openai/responses](https://developers.openai.com/api/reference/resources/responses/methods/create.md) · API key and Create a response | API project, credentials, supported model and cost |
| API-02 | Choose explicit history or provider-managed continuity | [api/conversation-state](https://developers.openai.com/api/docs/guides/conversation-state.md), [openai/responses](https://developers.openai.com/api/reference/resources/responses/methods/create.md), [api/your-data](https://developers.openai.com/api/docs/guides/your-data.md) · Manually manage conversation state; Data retention | API settings and endpoint retention eligibility |
| API-03 | Handle typed stream events and incomplete responses | [api/streaming-responses](https://developers.openai.com/api/docs/guides/streaming-responses.md) · Read the responses; Moderation risk | Endpoint/model support and SSE client |
| API-04 | Separate schema validity from business correctness | [api/structured-outputs](https://developers.openai.com/api/docs/guides/structured-outputs.md), [openai/responses](https://developers.openai.com/api/reference/resources/responses/methods/create.md) · Schema support and handling refusals | Supported model and subset of JSON Schema |
| API-05 | Implement an authorized and idempotent tool loop | [api/function-calling](https://developers.openai.com/api/docs/guides/function-calling.md), [openai/responses](https://developers.openai.com/api/reference/resources/responses/methods/create.md) · Handling function calls and tool results | Server identity, permissions and tool support |
| API-06 | Test input limits and media normalization | [api/images-vision](https://developers.openai.com/api/docs/guides/images-vision.md), [api/realtime](https://developers.openai.com/api/docs/guides/realtime.md) · Image inputs and Realtime overview | Supported models, transports and regional requirements |
| API-07 | Handle interruption and transport-specific state | [api/realtime](https://developers.openai.com/api/docs/guides/realtime.md) · Connect to Realtime | Transport, client/server credential boundary and budget |
| RET-01 | Version the index and evaluate chunk retrieval | [api/embeddings](https://developers.openai.com/api/docs/guides/embeddings.md), [api/retrieval](https://developers.openai.com/api/docs/guides/retrieval.md) · Semantic search; Attribute filtering | Model and vector store access, tenant metadata |
| RET-02 | Verify filters, citations and abstention | [api/retrieval](https://developers.openai.com/api/docs/guides/retrieval.md), [api/tools-file-search](https://developers.openai.com/api/docs/guides/tools-file-search.md) · Attribute filtering; File search | API support, tenant authorization and pipeline controls |
| MCP-01 | Initialize and discover MCP capabilities | [mcp/spec](https://modelcontextprotocol.io/specification/2026-07-28), [chat/extend/mcp](https://learn.chatgpt.com/docs/extend/mcp.md), [plugins/build/mcp-server](https://developers.openai.com/plugins/build/mcp-server.md) · Lifecycle and server creation | Negotiated protocol, client capability and transport |
| MCP-02 | Connect a least-privilege MCP server | [mcp/spec](https://modelcontextprotocol.io/specification/2026-07-28), [plugins/build/auth](https://developers.openai.com/plugins/build/auth.md) · MCP authorization spec requirements | OAuth authorization server, host settings and scopes |
| MCP-03 | Render a tool result with a fallback | [plugins/build/chatgpt-ui](https://developers.openai.com/plugins/build/chatgpt-ui.md), [plugins/build/mcp-server](https://developers.openai.com/plugins/build/mcp-server.md) · Start with MCP Apps; Layer on ChatGPT extensions | Host support, frame restrictions and resource registration |
| AG-01 | Choose ownership for the agent loop and state | [api/agents](https://developers.openai.com/api/docs/guides/agents.md), [api/agents/sdk](https://developers.openai.com/api/docs/guides/agents/sdk.md), [api/agents-api/overview](https://developers.openai.com/api/docs/guides/agents-api/overview.md), [api/agents-api/architecture](https://developers.openai.com/api/docs/guides/agents-api/architecture.md) · Compare approaches; Harness and environment | Product access, supported languages and deployment |
| AG-02 | Migrate an Agent Builder workflow with evidence | [api/agent-builder](https://developers.openai.com/api/docs/guides/agent-builder.md), [openai/deprecations](https://developers.openai.com/api/docs/deprecations.md) · Agent Builder retirement and migration | Current availability, retained artifacts and replacement access |
| GOV-01 | Map identity, retention and workspace settings to evidence | [chat/enterprise/admin-setup](https://learn.chatgpt.com/docs/enterprise/admin-setup.md), [chat/enterprise/agent-security](https://learn.chatgpt.com/docs/enterprise/agent-security.md), [api/your-data](https://developers.openai.com/api/docs/guides/your-data.md), [help/privacy](https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt) · Admin rollout; Data retention controls | Workspace role, plan, region and endpoint eligibility |
| GOV-02 | Verify policy inheritance and access revocation | [chat/enterprise/cloud-local-access](https://learn.chatgpt.com/docs/enterprise/cloud-local-access.md), [chat/enterprise/chatgpt-work-cloud-security](https://learn.chatgpt.com/docs/enterprise/chatgpt-work-cloud-security.md) · Setup; OpenTelemetry and audit coverage | Admin policy, client rollout and availability |
| REL-01 | Build test cases and migrate hosted Evals | [api/evaluation-best-practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices.md), [api/evals](https://developers.openai.com/api/docs/guides/evals.md), [api/trace-grading](https://developers.openai.com/api/docs/guides/trace-grading.md) · Migrate from OpenAI Evals; Traces | Available evaluator, dataset access and drift controls |
| REL-02 | Measure cache effects and shape load safely | [api/prompt-caching](https://developers.openai.com/api/docs/guides/prompt-caching.md), [api/rate-limits](https://developers.openai.com/api/docs/guides/rate-limits.md), [api/batch](https://developers.openai.com/api/docs/guides/batch.md), [api/production-best-practices](https://developers.openai.com/api/docs/guides/production-best-practices.md) · Prompt caching; Rate limits; Batch API | Model/project limits and service-level targets |
| CAP-01 | Build and validate a release evidence assistant | [microsoft/dotnet](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet), [api/function-calling](https://developers.openai.com/api/docs/guides/function-calling.md), [api/structured-outputs](https://developers.openai.com/api/docs/guides/structured-outputs.md) · CLI and output/tool contracts | Pinned .NET/Node runtimes, authorized fixture inputs |
| CAP-02 | Validate a tutorial update across environments | [github/worktrees](https://git-scm.com/docs/git-worktree), [chat/code-review](https://learn.chatgpt.com/docs/code-review.md), [api/evaluation-best-practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices.md) · Worktrees; code review; eval design | Review checkout, CI and browser setup |

## Source retrieval and review status

| Source | State | Revision or evidence |
| --- | --- | --- |
| [chat/whats-new/chat-and-work](https://learn.chatgpt.com/docs/whats-new/chat-and-work.md) | Relevant passages checked | HTTP 200 · 1785 bytes · Dec 14, 2026 migration notice |
| [chat/use-chatgpt-for-work](https://learn.chatgpt.com/docs/use-chatgpt-for-work.md) | Relevant passages checked | HTTP 200 · 7686 bytes |
| [chat/app](https://learn.chatgpt.com/docs/app.md) | Retrieved · review pending | HTTP 200 · 3621 bytes |
| [chat/windows/windows-app](https://learn.chatgpt.com/docs/windows/windows-app.md) | Retrieved · review pending | HTTP 200 · 9454 bytes |
| [chat/artifacts-viewer](https://learn.chatgpt.com/docs/artifacts-viewer.md) | Relevant passages checked | HTTP 200 · 4553 bytes |
| [chat/auth](https://learn.chatgpt.com/docs/auth.md) | Retrieved · review pending | HTTP 200 · 17369 bytes |
| [chat/automations](https://learn.chatgpt.com/docs/automations.md) | Retrieved · review pending | HTTP 200 · 18605 bytes |
| [chat/browser](https://learn.chatgpt.com/docs/browser.md) | Retrieved · review pending | HTTP 200 · 19242 bytes |
| [chat/chrome-extension](https://learn.chatgpt.com/docs/chrome-extension.md) | Retrieved · review pending | HTTP 200 · 10142 bytes |
| [chat/computer-use](https://learn.chatgpt.com/docs/computer-use.md) | Retrieved · review pending | HTTP 200 · 10958 bytes |
| [chat/projects](https://learn.chatgpt.com/docs/projects.md) | Relevant passages checked | HTTP 200 · 14609 bytes |
| [chat/enterprise/cloud-local-access](https://learn.chatgpt.com/docs/enterprise/cloud-local-access.md) | Relevant passages checked | HTTP 200 · 20850 bytes |
| [chat/enterprise/agent-security](https://learn.chatgpt.com/docs/enterprise/agent-security.md) | Retrieved · review pending | HTTP 200 · 15368 bytes |
| [chat/enterprise/admin-setup](https://learn.chatgpt.com/docs/enterprise/admin-setup.md) | Retrieved · review pending | HTTP 200 · 20958 bytes |
| [chat/enterprise/chatgpt-work-cloud-security](https://learn.chatgpt.com/docs/enterprise/chatgpt-work-cloud-security.md) | Retrieved · review pending | HTTP 200 · 22911 bytes |
| [chat/dots/tasks-and-memory](https://learn.chatgpt.com/docs/dots/tasks-and-memory.md) | Relevant passages checked | HTTP 200 · 8312 bytes |
| [chat/dots/controls](https://learn.chatgpt.com/docs/dots/controls.md) | Retrieved · review pending | HTTP 200 · 8279 bytes |
| [chat/dots/computers-and-apps](https://learn.chatgpt.com/docs/dots/computers-and-apps.md) | Retrieved · review pending | HTTP 200 · 7848 bytes |
| [chat/developer-commands](https://learn.chatgpt.com/docs/developer-commands.md) | Retrieved · review pending | HTTP 200 · 64705 bytes |
| [chat/reference/settings](https://learn.chatgpt.com/docs/reference/settings.md) | Retrieved · review pending | HTTP 200 · 5007 bytes |
| [chat/environments/modes](https://learn.chatgpt.com/docs/environments/modes.md) | Relevant passages checked | HTTP 200 · 2956 bytes |
| [chat/environments/local-environment](https://learn.chatgpt.com/docs/environments/local-environment.md) | Retrieved · review pending | HTTP 200 · 3277 bytes |
| [chat/environments/git-worktrees](https://learn.chatgpt.com/docs/environments/git-worktrees.md) | Retrieved · review pending | HTTP 200 · 12670 bytes |
| [chat/environments/cloud-environments](https://learn.chatgpt.com/docs/environments/cloud-environments.md) | Retrieved · review pending | HTTP 200 · 31860 bytes |
| [chat/codex/cli](https://learn.chatgpt.com/docs/codex/cli.md) | Retrieved · review pending | HTTP 200 · 6289 bytes |
| [chat/ide](https://learn.chatgpt.com/docs/ide.md) | Retrieved · review pending | HTTP 200 · 4406 bytes |
| [chat/agent-approvals-security](https://learn.chatgpt.com/docs/agent-approvals-security.md) | Relevant passages checked | HTTP 200 · 35174 bytes |
| [chat/agent-configuration/agents-md](https://learn.chatgpt.com/docs/agent-configuration/agents-md.md) | Relevant passages checked | HTTP 200 · 9149 bytes |
| [chat/agent-configuration/rules](https://learn.chatgpt.com/docs/agent-configuration/rules.md) | Relevant passages checked | HTTP 200 · 6865 bytes |
| [chat/agent-configuration/subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents.md) | Relevant passages checked | HTTP 200 · 22839 bytes |
| [chat/config-file/config-basic](https://learn.chatgpt.com/docs/config-file/config-basic.md) | Retrieved · review pending | HTTP 200 · 12643 bytes |
| [chat/config-file/config-advanced](https://learn.chatgpt.com/docs/config-file/config-advanced.md) | Retrieved · review pending | HTTP 200 · 65232 bytes |
| [chat/config-file/config-reference](https://learn.chatgpt.com/docs/config-file/config-reference.md) | Relevant passages checked | HTTP 200 · 157292 bytes |
| [chat/codex-sdk](https://learn.chatgpt.com/docs/codex-sdk.md) | Retrieved · review pending | HTTP 200 · 14958 bytes |
| [chat/app-server](https://learn.chatgpt.com/docs/app-server.md) | Retrieved · review pending | HTTP 200 · 131841 bytes |
| [chat/code-review](https://learn.chatgpt.com/docs/code-review.md) | Retrieved · review pending | HTTP 200 · 16393 bytes |
| [chat/extend/mcp](https://learn.chatgpt.com/docs/extend/mcp.md) | Retrieved · review pending | HTTP 200 · 31875 bytes |
| [chat/build-skills](https://learn.chatgpt.com/docs/build-skills.md) | Retrieved · review pending | HTTP 200 · 12121 bytes |
| [chat/build-plugins](https://learn.chatgpt.com/docs/build-plugins.md) | Retrieved · review pending | HTTP 200 · 15245 bytes |
| [chat/custom-prompts](https://learn.chatgpt.com/docs/custom-prompts.md) | Retrieved · review pending | HTTP 200 · 3357 bytes |
| [api/reasoning](https://developers.openai.com/api/docs/guides/reasoning.md) | Relevant passages checked | HTTP 200 · 83229 bytes |
| [api/latest-model](https://developers.openai.com/api/docs/guides/latest-model.md) | Relevant passages checked | HTTP 200 · 7296 bytes |
| [api/conversation-state](https://developers.openai.com/api/docs/guides/conversation-state.md) | Retrieved · review pending | HTTP 200 · 26479 bytes |
| [api/streaming-responses](https://developers.openai.com/api/docs/guides/streaming-responses.md) | Relevant passages checked | HTTP 200 · 8680 bytes |
| [api/structured-outputs](https://developers.openai.com/api/docs/guides/structured-outputs.md) | Relevant passages checked | HTTP 200 · 156380 bytes |
| [api/function-calling](https://developers.openai.com/api/docs/guides/function-calling.md) | Relevant passages checked | HTTP 200 · 86357 bytes |
| [api/embeddings](https://developers.openai.com/api/docs/guides/embeddings.md) | Retrieved · review pending | HTTP 200 · 158764 bytes |
| [api/retrieval](https://developers.openai.com/api/docs/guides/retrieval.md) | Relevant passages checked | HTTP 200 · 62726 bytes |
| [api/tools-file-search](https://developers.openai.com/api/docs/guides/tools-file-search.md) | Retrieved · review pending | HTTP 200 · 30542 bytes |
| [api/images-vision](https://developers.openai.com/api/docs/guides/images-vision.md) | Retrieved · review pending | HTTP 200 · 43119 bytes |
| [api/realtime](https://developers.openai.com/api/docs/guides/realtime.md) | Retrieved · review pending | HTTP 200 · 10702 bytes |
| [api/agents](https://developers.openai.com/api/docs/guides/agents.md) | Retrieved · review pending | HTTP 200 · 5474 bytes |
| [api/agents-api/overview](https://developers.openai.com/api/docs/guides/agents-api/overview.md) | Retrieved · review pending | HTTP 200 · 15682 bytes |
| [api/agents-api/architecture](https://developers.openai.com/api/docs/guides/agents-api/architecture.md) | Retrieved · review pending | HTTP 200 · 5863 bytes |
| [api/agents/sdk](https://developers.openai.com/api/docs/guides/agents/sdk.md) | Retrieved · review pending | HTTP 200 · 7038 bytes |
| [api/evaluation-best-practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices.md) | Retrieved · review pending | HTTP 200 · 23045 bytes |
| [api/evals](https://developers.openai.com/api/docs/guides/evals.md) | Relevant passages checked | HTTP 200 · 1863 bytes |
| [api/trace-grading](https://developers.openai.com/api/docs/guides/trace-grading.md) | Retrieved · review pending | HTTP 200 · 663 bytes |
| [api/prompt-caching](https://developers.openai.com/api/docs/guides/prompt-caching.md) | Retrieved · review pending | HTTP 200 · 61531 bytes |
| [api/rate-limits](https://developers.openai.com/api/docs/guides/rate-limits.md) | Retrieved · review pending | HTTP 200 · 34861 bytes |
| [api/your-data](https://developers.openai.com/api/docs/guides/your-data.md) | Relevant passages checked | HTTP 200 · 26939 bytes |
| [api/production-best-practices](https://developers.openai.com/api/docs/guides/production-best-practices.md) | Retrieved · review pending | HTTP 200 · 19813 bytes |
| [api/agent-builder](https://developers.openai.com/api/docs/guides/agent-builder.md) | Retrieved · review pending | HTTP 200 · 664 bytes |
| [api/batch](https://developers.openai.com/api/docs/guides/batch.md) | Retrieved · review pending | HTTP 200 · 23430 bytes |
| [plugins/build/mcp-server](https://developers.openai.com/plugins/build/mcp-server.md) | Relevant passages checked | HTTP 200 · 43599 bytes |
| [plugins/build/auth](https://developers.openai.com/plugins/build/auth.md) | Relevant passages checked | HTTP 200 · 68085 bytes |
| [plugins/build/skills](https://developers.openai.com/plugins/build/skills.md) | Relevant passages checked | HTTP 200 · 5327 bytes |
| [plugins/build/chatgpt-ui](https://developers.openai.com/plugins/build/chatgpt-ui.md) | Relevant passages checked | HTTP 200 · 69588 bytes |
| [plugins/deploy/submission](https://developers.openai.com/plugins/deploy/submission.md) | Retrieved · review pending | HTTP 200 · 63594 bytes |
| [plugins/guidance/security-privacy](https://developers.openai.com/plugins/guidance/security-privacy.md) | Inaccessible | HTTP Error 404: Not Found |
| [openai/quickstart](https://developers.openai.com/api/docs/quickstart.md) | Relevant passages checked | HTTP 200 · 56309 bytes |
| [openai/responses](https://developers.openai.com/api/reference/resources/responses/methods/create.md) | Retrieved · review pending | HTTP 200 · 696984 bytes |
| [openai/deprecations](https://developers.openai.com/api/docs/deprecations.md) | Retrieved · review pending | HTTP 200 · 72825 bytes |
| [mcp/spec](https://modelcontextprotocol.io/specification/2026-07-28) | Retrieved · review pending | HTTP 200 · 168993 bytes |
| [github/worktrees](https://git-scm.com/docs/git-worktree) | Retrieved · review pending | HTTP 200 · 100836 bytes |
| [microsoft/dotnet](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet) | Retrieved · review pending | HTTP 200 · 70526 bytes |
| [help/projects](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) | Relevant passages checked | HTTP 200 · 183142 bytes |
| [help/memory](https://help.openai.com/en/articles/8590148-memory-in-chatgpt) | Relevant passages checked | HTTP 200 · 115208 bytes |
| [help/research](https://help.openai.com/en/articles/10500283-deep-research-in-chatgpt) | Relevant passages checked | HTTP 200 · 102847 bytes |
| [help/gpts](https://help.openai.com/en/articles/8554397-creating-and-editing-gpts) | Relevant passages checked | HTTP 200 · 101348 bytes |
| [help/privacy](https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt) | Relevant passages checked | HTTP 200 · 102390 bytes |
| [help/github](https://help.openai.com/en/articles/11145903-connecting-github-to-chatgpt) | Retrieved · review pending | HTTP 200 · 91945 bytes |
| [index/learn](https://learn.chatgpt.com/docs/llms.txt) | Discovery index | HTTP 200 · 37728 bytes |
| [index/help](https://help.openai.com/en) | Discovery index | HTTP 200 · 71835 bytes |
| [index/developers](https://developers.openai.com/llms.txt) | Discovery index | HTTP 200 · 6785 bytes |
| [index/api](https://developers.openai.com/api/llms.txt) | Discovery index | HTTP 200 · 1765 bytes |
| [index/plugins](https://developers.openai.com/plugins/llms.txt) | Discovery index | HTTP 200 · 5900 bytes |
| [index/cookbook](https://developers.openai.com/cookbook/llms.txt) | Discovery index | HTTP 200 · 18497 bytes |
| [index/api-guides](https://developers.openai.com/api/docs/llms.txt) | Discovery index | HTTP 200 · 50047 bytes |

The combined ChatGPT and plugin exports were opened in discovery. The Codex manual URL was inaccessible in web retrieval. The plugin security guidance URL returned HTTP 404 in the direct retrieval. Resolve replacements before writing the corresponding modules. Most sources expose no stable published revision in this record.

R01 remains in progress. Follow subordinate references and close coverage for personalization, product settings, enterprise identity and compliance, workspace agents, plugin testing and distribution, and the API event, usage and pricing lifecycle before freezing the hierarchy.

## Additional evidence reviewed for the next batch

- CTX-01 · The Memory help page distinguishes the memory summary, saved memories, prior chats, files and connected sources. Changing what gets mentioned and removing underlying information are different operations. Deletion may require acting on multiple sources. Verify the UI path and data control available to the learner before prescribing it. [Memory in ChatGPT · Correct or remove remembered information](https://help.openai.com/en/articles/8590148-memory-in-chatgpt)
- CTX-01 · Temporary chats have their own lifecycle and personalization choices. The project documentation describes both personalized and unpersonalized temporary chats. An individual interaction cannot verify persistence or retention across underlying systems. Use synthetic context and test the applicable UI on the learner's account. [Data controls in ChatGPT](https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt)
- CTX-02 · The current project guide documents changing an eligible existing project to project-only memory in Project settings. Shared projects automatically use project-only memory. Policy, personalization settings and the plan influence behavior. Restrict the initial verification to synthetic facts with independent source visibility checks. [Projects in ChatGPT · Memory in projects](https://help.openai.com/en/articles/10169521-projects-in-chatgpt)

## Next research target · Interactive surfaces

- ART-03 · The browser guide covers distinct desktop and cloud routes and a credential handoff when the interface offers it. The browser extension guide covers supported desktop browsers and website access controls. Teach a scoped read-only action with an observable read-back before any interaction that changes a website. [Browser](https://learn.chatgpt.com/docs/browser) · [Browser extension](https://learn.chatgpt.com/docs/chrome-extension)
- ART-04 · The Computer Use guide separates operating-system permissions, ChatGPT app approval and filesystem or shell sandbox behavior. Windows includes foreground constraints. Start with verification in a disposable document or another nonconsequential local application, and test the unavailable-permission path separately. [Computer Use](https://learn.chatgpt.com/docs/computer-use)

## Next research target · GPTs and extensibility

- EXT-01 · The GPT builder article describes creation availability and configuration such as instructions, knowledge and capabilities. Confirm the eligible editor client and sharing role before teaching the steps. Separate knowledge-backed responses from access to an external app. [Creating and editing GPTs](https://help.openai.com/en/articles/8554397-creating-and-editing-gpts)
- EXT-02 · The GitHub connection help includes permission setup and separately discusses task workflows based on pull request activity. Teach account and repository confirmation from the connection itself before any branch operation, and verify the organization's installation policy. [Connecting GitHub to ChatGPT](https://help.openai.com/en/articles/11145903-connecting-github-to-chatgpt)
- EXT-03 · A skill can carry instructions with supporting files and can complement an MCP server. Document the distinct configuration and installation paths for ChatGPT, plugins and Codex. Use fixture tests for activation and nonactivation. [Build skills](https://learn.chatgpt.com/docs/build-skills) · [Build plugins](https://learn.chatgpt.com/docs/build-plugins)
- EXT-01 · The dedicated Enterprise transition guide says custom GPT instructions and resources can transfer to a plugin and that custom actions must be rebuilt. Eligibility and retirement timing depend on the notices applicable to the workspace. V2 already documents the retirement distinction. For V3, add role-specific migration, a tool-scope mapping and parity checks for explicit or automatic selection. [Moving your custom GPT workflows to plugins](https://learn.chatgpt.com/docs/migrate-custom-gpts)

## Verified Codex client preflight

The Linux lab installed Codex CLI 0.180.0 in a disposable npm folder. Its local help exposed exec and execpolicy check. The command reference and local help both support a versioned distinction between interactive use and noninteractive execution. The actual local help identifies the generic config override as deprecated in this version, so the lesson leads with dedicated supported flags. Authentication and model execution remain account-level checks. [Codex CLI](https://learn.chatgpt.com/docs/codex/cli) · [Developer commands](https://learn.chatgpt.com/docs/developer-commands?surface=cli) · [Authentication](https://learn.chatgpt.com/docs/auth)

The config docs distinguish constraints from defaults and show the current named profile files. The rule docs distinguish project trust, managed Work policy and local Codex rules. Executed check results in the implementation report refer only to the explicit synthetic rule file and evaluated arguments. [Config basics](https://learn.chatgpt.com/docs/config-file/config-basic) · [Advanced Configuration](https://learn.chatgpt.com/docs/config-file/config-advanced) · [Rules](https://learn.chatgpt.com/docs/agent-configuration/rules)

## Worktree and environment evidence

- CX-05 · The managed-worktree guide documents detached starting state, deliberately included changes, ignored-file inclusion and cleanup rules. Manual linked Git worktrees have separate working files and reference state shared by their common repository. The lab directly tests isolation, branch ownership and cleanup for manual Git only. [Codex Worktrees](https://learn.chatgpt.com/docs/environments/git-worktrees) · [git-worktree](https://git-scm.com/docs/git-worktree)
- CX-06 · Current Cloud environments distinguish saving, publishing the prepared image and sharing. The guide documents installation and startup controls, fresh tasks and HTTPS secret substitution to authorized destinations. Treat the legacy setup and internet guide as separate runtime documentation. [Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments) · [Codex Cloud Legacy](https://learn.chatgpt.com/docs/environments/cloud-environment)
- CX-07 · Independently verify code-review evidence and CI against a pinned revision, including trigger behavior checked from repository definitions. [Code review](https://learn.chatgpt.com/docs/code-review)
