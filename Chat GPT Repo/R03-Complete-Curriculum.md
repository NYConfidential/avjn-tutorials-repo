# R03 · V3 curriculum working hierarchy

The initial end-to-end design progresses from operating the product to implementing reusable integrations and validating enterprise deployments. The capability matrix maps an initial teaching target to each subsection. Open R01 gaps can add or expand parts of the hierarchy.

## M01 · Operating ChatGPT and Codex

Prerequisites · Familiarity with Git and a terminal.

Select a product surface and verify executor and output identity.

- 1.1 Operate the current product
  - 1.1.1 Choose a surface
    - 1.1.1.1 ChatGPT and Codex
      - 1.1.1.1.1 Choose the surface after the Chat and Work rollout (UI-01)
    - 1.1.1.2 Model and effort controls
      - 1.1.1.2.1 Select reasoning effort and verify capability (UI-02)
- 1.2 Locate data and execution
  - 1.2.1 Establish execution provenance
    - 1.2.1.1 Local and cloud sessions
      - 1.2.1.1.1 Identify the executor before using a path (UI-03)
      - 1.2.1.1.2 Read back the deliverable from its destination (UI-04)

## M02 · Conversation, Memory and Context Engineering

Prerequisites · M01

Control context selection, safely transfer requirements and identify project boundaries.

- 2.1 Manage conversation state
  - 2.1.1 Control retained context
    - 2.1.1.1 Memory and Temporary Chat
      - 2.1.1.1.1 Trace where retained information is sourced (CTX-01)
- 2.2 Manage shared context
  - 2.2.1 Set up a project
    - 2.2.1.1 Files, instructions and sharing
      - 2.2.1.1.1 Verify project boundaries with synthetic sources (CTX-02)
  - 2.2.2 Prepare a handoff
    - 2.2.2.1 Prompt and context engineering
      - 2.2.2.1.1 Design a task contract with evidence and exclusions (CTX-03)

## M03 · Research, Files and Interactive Tools

Prerequisites · M01, M02

Collect evidence and prove generated artifacts reflect sources.

- 3.1 Work with evidence
  - 3.1.1 Research from sources
    - 3.1.1.1 Search and research plans
      - 3.1.1.1.1 Constrain and validate a deep research task (ART-01)
  - 3.1.2 Extract and verify artifacts
    - 3.1.2.1 Files and previews
      - 3.1.2.1.1 Audit a generated table against a fixture (ART-02)
- 3.2 Operate browser and desktop tools
  - 3.2.1 Choose an interaction surface
    - 3.2.1.1 Browser isolation
      - 3.2.1.1.1 Use browser sessions with scoped access (ART-03)
    - 3.2.1.2 Desktop interaction
      - 3.2.1.2.1 Verify Computer Use on a disposable document (ART-04)

## M04 · Custom GPTs, Connected Apps and Skills

Prerequisites · M02, M03

Configure reusable workflows and verify provider identity and data scope.

- 4.1 Configure reusable assistants
  - 4.1.1 Configure a GPT
    - 4.1.1.1 GPT design
      - 4.1.1.1.1 Inventory an existing GPT and verify migration eligibility (EXT-01)
    - 4.1.1.2 Enterprise migration
      - 4.1.1.2.1 Replace a legacy custom action and verify parity (EXT-04)
  - 4.1.2 Connect applications
    - 4.1.2.1 Provider identity
      - 4.1.2.1.1 Verify the account and repository behind a connected app (EXT-02)
- 4.2 Distribute reusable workflows
  - 4.2.1 Author skills
    - 4.2.1.1 Skill lifecycle
      - 4.2.1.1.1 Test triggering and tool use before packaging a skill (EXT-03)

## M05 · Codex Clients, Configuration and Permissions

Prerequisites · M01, M02

Operate the CLI and IDE and verify configuration and permissions.

- 5.1 Install and operate Codex
  - 5.1.1 Start a local session
    - 5.1.1.1 Client setup
      - 5.1.1.1.1 Install, authenticate and verify CLI and IDE identity (CX-01)
  - 5.1.2 Control a session
    - 5.1.2.1 Interactive and headless commands
      - 5.1.2.1.1 Choose between interactive controls and codex exec (CX-02)
- 5.2 Configure a team project
  - 5.2.1 Layer settings and instructions
    - 5.2.1.1 Configuration precedence
      - 5.2.1.1.1 Distinguish profiles, project guidance and policy (CX-03)
  - 5.2.2 Constrain execution
    - 5.2.2.1 Approvals and command rules
      - 5.2.2.1.1 Diagnose blocked actions without weakening policy (CX-04)

## M06 · Codex Environments and Repository Engineering

Prerequisites · M05

Isolate repository work and produce reproducible verification evidence.

- 6.1 Isolate changes
  - 6.1.1 Allocate repository work
    - 6.1.1.1 Git worktrees
      - 6.1.1.1.1 Create and verify a disposable worktree (CX-05)
    - 6.1.1.2 Cloud setups
      - 6.1.1.2.1 Publish and verify a reusable cloud environment (CX-06)
- 6.2 Integrate and review changes
  - 6.2.1 Review a candidate
    - 6.2.1.1 Verification and source control
      - 6.2.1.1.1 Reconcile differences between local tests and CI (CX-07)

## M07 · Delegation, Dots, Automation and Codex Integration

Prerequisites · M04, M06

Split independent work and operate bounded personal and programmatic agents.

- 7.1 Delegate work safely
  - 7.1.1 Coordinate local and hosted agents
    - 7.1.1.1 Subagent ownership
      - 7.1.1.1.1 Split read-only investigations and reconcile results (OR-01)
  - 7.1.2 Schedule recurring work
    - 7.1.2.1 Personal automation and dots
      - 7.1.2.1.1 Distinguish active work, schedules and supported events (OR-02)
- 7.2 Build development integrations
  - 7.2.1 Select an integration contract
    - 7.2.1.1 Codex CLI, SDK and App Server
      - 7.2.1.1.1 Design a reviewed programmatic Codex workflow (OR-03)

## M08 · Responses API and .NET Integration

Prerequisites · M01, M02

Implement a typed Responses adapter and handle state, errors and streaming.

- 8.1 Run the first API workflow
  - 8.1.1 Set API boundaries
    - 8.1.1.1 Authentication and endpoint
      - 8.1.1.1.1 Submit and inspect a Responses request (API-01)
  - 8.1.2 Maintain conversation continuity
    - 8.1.2.1 Response state
      - 8.1.2.1.1 Choose explicit history or provider-managed continuity (API-02)
  - 8.1.3 Read partial results
    - 8.1.3.1 Streaming delivery
      - 8.1.3.1.1 Handle typed stream events and incomplete responses (API-03)

## M09 · Structured Outputs and Application Tools

Prerequisites · M08

Validate structured output and authorize correlated tool operations.

- 9.1 Constrain output contracts
  - 9.1.1 Parse model output
    - 9.1.1.1 JSON schema and domain validation
      - 9.1.1.1.1 Separate schema validity from business correctness (API-04)
  - 9.1.2 Execute approved tools
    - 9.1.2.1 Server-side dispatch
      - 9.1.2.1.1 Implement an authorized and idempotent tool loop (API-05)

## M10 · Multimodal and Realtime Applications

Prerequisites · M08, M09

Design bounded media pipelines with observable session behavior.

- 10.1 Integrate multimodal inputs
  - 10.1.1 Process media artifacts
    - 10.1.1.1 Images and speech
      - 10.1.1.1.1 Test input limits and media normalization (API-06)
  - 10.1.2 Stream audio interactions
    - 10.1.2.1 Realtime sessions
      - 10.1.2.1.1 Handle interruption and transport-specific state (API-07)

## M11 · Embeddings, Retrieval and Grounding

Prerequisites · M08, M09

Evaluate index and retrieval behavior separately from generated claims.

- 11.1 Index a document corpus
  - 11.1.1 Plan retrieval
    - 11.1.1.1 Embeddings and ingestion
      - 11.1.1.1.1 Version the index and evaluate chunk retrieval (RET-01)
  - 11.1.2 Constrain retrieval
    - 11.1.2.1 Managed and application retrieval
      - 11.1.2.1.1 Verify filters, citations and abstention (RET-02)

## M12 · MCP and ChatGPT Plugin Engineering

Prerequisites · M04, M09

Implement protocol discovery, authorization and portable tool UI.

- 12.1 Implement a protocol boundary
  - 12.1.1 Negotiate a connection
    - 12.1.1.1 Lifecycle and transports
      - 12.1.1.1.1 Initialize and discover MCP capabilities (MCP-01)
  - 12.1.2 Authorize remote tools
    - 12.1.2.1 Per-invocation access
      - 12.1.2.1.1 Connect a least-privilege MCP server (MCP-02)
- 12.2 Build a ChatGPT plugin
  - 12.2.1 Add a structured interface
    - 12.2.1.1 MCP Apps bridge
      - 12.2.1.1.1 Render a tool result with a fallback (MCP-03)

## M13 · Agents SDK, Agents API and Durable Orchestration

Prerequisites · M07, M09, M12

Choose an ownership model for durable execution and migrate legacy workflows.

- 13.1 Build durable agent applications
  - 13.1.1 Select the execution model
    - 13.1.1.1 Responses, SDK and managed agents
      - 13.1.1.1.1 Choose ownership for the agent loop and state (AG-01)
  - 13.1.2 Plan runtime migrations
    - 13.1.2.1 Current and retired products
      - 13.1.2.1.1 Migrate an Agent Builder workflow with evidence (AG-02)

## M14 · Enterprise Administration, Privacy and Governance

Prerequisites · M04, M06, M08, M12

Verify workspace and API controls with observed denials and revocation.

- 14.1 Configure enterprise access
  - 14.1.1 Apply workspace and endpoint policy
    - 14.1.1.1 Identity and data lifecycle
      - 14.1.1.1.1 Map identity, retention and workspace settings to evidence (GOV-01)
  - 14.1.2 Review agent execution
    - 14.1.2.1 Local and cloud audit
      - 14.1.2.1.1 Verify policy inheritance and access revocation (GOV-02)

## M15 · Reliability, Evaluation and Cost Engineering

Prerequisites · M08, M09, M11, M13

Measure correctness and performance and tune budgets and controls.

- 15.1 Evaluate quality and performance
  - 15.1.1 Measure correctness
    - 15.1.1.1 Evaluation and migration
      - 15.1.1.1.1 Build test cases and migrate hosted Evals (REL-01)
  - 15.1.2 Operate within budgets
    - 15.1.2.1 Caching, limits and async work
      - 15.1.2.1.1 Measure cache effects and shape load safely (REL-02)

## M16 · Enterprise Implementation Projects

Prerequisites · M06, M09, M12, M14, M15

Ship reviewable fixture-backed implementations with evidence and rollback instructions.

- 16.1 Deliver an enterprise workflow
  - 16.1.1 Build a release assistant
    - 16.1.1.1 ASP.NET Core and React integration
      - 16.1.1.1.1 Build and validate a release evidence assistant (CAP-01)
  - 16.1.2 Review a documentation release
    - 16.1.2.1 IT Tutorial integration
      - 16.1.2.1.1 Validate a tutorial update across environments (CAP-02)
