# P03 — Complete Curriculum

P04 expands the approved 24-module names and sequence into a five-level hierarchy. Editorial labels map to dotted numeric IDs in the review edition. Each outline-only module has a complete title tree. Implemented modules include lessons and assessments as shown below.

**Inventory** — 24 modules, 28 lessons, 52 topics, 66 sections, 163 subsections.

## M01 — ChatGPT Architecture and Ecosystem

Prerequisites — None. Content implemented.

- **M01.L01** Reasoning systems in product context
  - **M01.L01.T01** Model and host responsibilities
    - **M01.L01.T01.S01** System boundaries
      - **M01.L01.T01.S01.SS01** Model inputs and outputs
      - **M01.L01.T01.S01.SS02** Host instructions and available tools
      - **M01.L01.T01.S01.SS03** Observable evidence
  - **M01.L01.T02** Product and API surfaces
    - **M01.L01.T02.S01** Interfaces and contracts
      - **M01.L01.T02.S01.SS01** Interactive products and developer APIs
      - **M01.L01.T02.S01.SS02** Availability and lifecycle
      - **M01.L01.T02.S01.SS03** Translate a prototype into an integration contract
- **M01.L02** Engineering adoption
  - **M01.L02.T01** Selecting an integration surface
    - **M01.L02.T01.S01** Decision criteria
      - **M01.L02.T01.S01.SS01** Human-in-the-loop workflows
      - **M01.L02.T01.S01.SS02** Embedded application workflows
      - **M01.L02.T01.S01.SS03** Set a launch gate and fallback

## M02 — Models, Reasoning and Inference

Prerequisites — M01. Content implemented.

- **M02.L01** Model behavior
  - **M02.L01.T01** Inference and context
    - **M02.L01.T01.S01** Conceptual model
      - **M02.L01.T01.S01.SS01** Tokens and context budgets
      - **M02.L01.T01.S01.SS02** Output uncertainty and grounding
      - **M02.L01.T01.S01.SS03** Inspect usage and plan for incomplete output
  - **M02.L01.T02** Selecting a model
    - **M02.L01.T02.S01** Workload fit
      - **M02.L01.T02.S01.SS01** Model capability and tool support
      - **M02.L01.T02.S01.SS02** Reasoning effort, latency and budget
      - **M02.L01.T02.S01.SS03** Identify cache opportunities without breaking isolation
    - **M02.L01.T02.S02** Comparative evaluation
      - **M02.L01.T02.S02.SS01** Representative fixtures and acceptance thresholds

## M03 — Chat, Work and Codex

Prerequisites — M01–M02. Content implemented.

- **M03.L01** Choosing a surface and locating the execution boundary
  - **M03.L01.T01** Surface selection and model effort
    - **M03.L01.T01.S01** Product responsibilities
      - **M03.L01.T01.S01.SS01** Choose Chat, Work or Codex by deliverable
      - **M03.L01.T01.S01.SS02** Match reasoning effort to risk and evidence
    - **M03.L01.T01.S02** Operating Chat and Work
      - **M03.L01.T01.S02.SS01** Run a project-scoped Chat and Work handoff
      - **M03.L01.T01.S02.SS02** Choose and record the active model and effort
  - **M03.L01.T02** Resources and execution environments
    - **M03.L01.T02.S01** Provenance and resource access
      - **M03.L01.T02.S01.SS01** Distinguish local files, cloud checkouts and GitHub reads
      - **M03.L01.T02.S01.SS02** Verify project context and tool visibility
    - **M03.L01.T02.S02** Execution capabilities
      - **M03.L01.T02.S02.SS01** Choose browser or terminal by evidence needed
      - **M03.L01.T02.S02.SS02** Separate read access, write access and approval
    - **M03.L01.T02.S03** Connecting real sources and choosing an execution host
      - **M03.L01.T02.S03.SS01** Compare GitHub and local checkout access
      - **M03.L01.T02.S03.SS02** Use the desktop browser and verify the local preview
- **M03.L02** Coordinating and verifying engineering work
  - **M03.L02.T01** Shared state and parallel sessions
    - **M03.L02.T01.S01** Handoff contracts
      - **M03.L02.T01.S01.SS01** Use Git and repository instructions as shared state
      - **M03.L02.T01.S01.SS02** Coordinate independent implementation and review
    - **M03.L02.T01.S02** Configuring and coordinating Codex
      - **M03.L02.T01.S02.SS01** Configure a scoped Codex CLI session
      - **M03.L02.T01.S02.SS02** Use an isolated checkout and revision-pinned handoff
  - **M03.L02.T02** Verification and recovery
    - **M03.L02.T02.S01** Controlled delivery
      - **M03.L02.T02.S01.SS01** Verify the branch, diff and tests independently
      - **M03.L02.T02.S01.SS02** Diagnose capability and environment failures
    - **M03.L02.T02.S02** Reference lab
      - **M03.L02.T02.S02.SS01** Preview an IT Tutorial module through a scoped handoff

## M04 — Conversation and Context Management

Prerequisites — M03. Content implemented.

- **M04.L01** Managing a long-lived task
  - **M04.L01.T01** Conversation state
    - **M04.L01.T01.S01** Context lifecycle
      - **M04.L01.T01.S01.SS01** Messages and attachments
      - **M04.L01.T01.S01.SS02** Summaries, truncation and fresh context
      - **M04.L01.T01.S01.SS03** Chain API turns with explicit state ownership
  - **M04.L01.T02** Decision continuity
    - **M04.L01.T02.S01** Revisable work
      - **M04.L01.T02.S01.SS01** Decision logs and assumptions
      - **M04.L01.T02.S01.SS02** Corrections and resuming interrupted work
      - **M04.L01.T02.S01.SS03** Pass a minimal reproducible handoff

## M05 — Memory and Personalization

Prerequisites — M04. Content implemented.

- **M05.L01** Personal settings and continuity
  - **M05.L01.T01** Memory controls
    - **M05.L01.T01.S01** Behavior and boundaries
      - **M05.L01.T01.S01.SS01** Saved personalization and prior context
      - **M05.L01.T01.S01.SS02** Inspecting, correcting and removing remembered information
      - **M05.L01.T01.S01.SS03** Use Temporary Chat for a bounded experiment
  - **M05.L01.T02** Organizational use
    - **M05.L01.T02.S01** Context hygiene
      - **M05.L01.T02.S01.SS01** Personal versus project context
      - **M05.L01.T02.S01.SS02** Managing sensitive preferences
      - **M05.L01.T02.S01.SS03** Audit personalization as an operational change

## M06 — Projects, Instructions and Knowledge Sources

Prerequisites — M04–M05. Content implemented.

- **M06.L01** Project organization
  - **M06.L01.T01** Project context
    - **M06.L01.T01.S01** Project setup
      - **M06.L01.T01.S01.SS01** Instructions, resources and scope
      - **M06.L01.T01.S01.SS02** Shared projects and project-only memory
      - **M06.L01.T01.S01.SS03** Verify onboarding with a known-answer task
  - **M06.L01.T02** Knowledge sources
    - **M06.L01.T02.S01** Source governance
      - **M06.L01.T02.S01.SS01** Versioned references and snapshots
      - **M06.L01.T02.S01.SS02** Precedence and conflicts
      - **M06.L01.T02.S01.SS03** Maintain provenance through a revision change

## M07 — Advanced Prompt Engineering

Prerequisites — M02, M04. Content implemented.

- **M07.L01** Designing verifiable tasks
  - **M07.L01.T01** Task contracts
    - **M07.L01.T01.S01** Prompt structure
      - **M07.L01.T01.S01.SS01** Objective, inputs and constraints
      - **M07.L01.T01.S01.SS02** Acceptance criteria and counterexamples
      - **M07.L01.T01.S01.SS03** Separate requirements from untrusted inputs
  - **M07.L01.T02** Refinement and diagnosis
    - **M07.L01.T02.S01** Iteration
      - **M07.L01.T02.S01.SS01** Examples and output contracts
      - **M07.L01.T02.S01.SS02** Prompt failures and targeted revisions
      - **M07.L01.T02.S01.SS03** Roll out prompt changes with a rubric

## M08 — Context Engineering

Prerequisites — M06–M07. Content implemented.

- **M08.L01** Building the evidence package
  - **M08.L01.T01** Context selection
    - **M08.L01.T01.S01** Working set design
      - **M08.L01.T01.S01.SS01** Retrieval cues and relevance
      - **M08.L01.T01.S01.SS02** Source provenance and context budget
      - **M08.L01.T01.S01.SS03** Verify retrieval using an evidence oracle
  - **M08.L01.T02** Context lifecycle
    - **M08.L01.T02.S01** Durable handoffs
      - **M08.L01.T02.S01.SS01** Summaries and versioned decisions
      - **M08.L01.T02.S01.SS02** Conflicting instructions and untrusted material
      - **M08.L01.T02.S01.SS03** Rehydrate context from a pinned checkpoint

## M09 — Tools, Plugins and External Integrations

Prerequisites — M03, M06, M08. Content implemented.

- **M09.L01** Integrating external systems
  - **M09.L01.T01** Capability discovery
    - **M09.L01.T01.S01** Tools and integrations
      - **M09.L01.T01.S01.SS01** Plugins, apps and connectors
      - **M09.L01.T01.S01.SS02** Authentication, authorization and availability
      - **M09.L01.T01.S01.SS03** Verify an action without duplicating it
  - **M09.L01.T02** Research and browser workflows
    - **M09.L01.T02.S01** Evidence gathering
      - **M09.L01.T02.S01.SS01** Web search and deep research
      - **M09.L01.T02.S01.SS02** Browser and computer-use boundaries
      - **M09.L01.T02.S01.SS03** Citation and source verification
- **M09.L02** Reusing workflows
  - **M09.L02.T01** Custom GPTs and skills
    - **M09.L02.T01.S01** Configurable behavior
      - **M09.L02.T01.S01.SS01** Availability and migration of custom GPTs
      - **M09.L02.T01.S01.SS02** Codex skills and repeatable workflows
      - **M09.L02.T01.S01.SS03** Test and version reusable workflows

## M10 — Files, Documents and Artifacts

Prerequisites — M06, M09. Content implemented.

- **M10.L01** Reading and producing files
  - **M10.L01.T01** Input formats and extraction
    - **M10.L01.T01.S01** Reliable ingestion
      - **M10.L01.T01.S01.SS01** Documents, spreadsheets and images
      - **M10.L01.T01.S01.SS02** OCR, truncation and source fidelity
      - **M10.L01.T01.S01.SS03** Validate imported tabular data before analysis
  - **M10.L01.T02** Artifact delivery
    - **M10.L01.T02.S01** Review and publication
      - **M10.L01.T02.S01.SS01** File identities and revisions
      - **M10.L01.T02.S01.SS02** Download, export and reproducibility
      - **M10.L01.T02.S01.SS03** Deliver a review artifact with traceable evidence

## M11 — GitHub Integration and Repository Management

Prerequisites — M03, M09. Content implemented.

- **M11.L01** Repository workflows
  - **M11.L01.T01** Connecting and identifying repositories
    - **M11.L01.T01.S01** Identity and access
      - **M11.L01.T01.S01.SS01** Repository permissions and refs
      - **M11.L01.T01.S01.SS02** Local versus hosted state
      - **M11.L01.T01.S01.SS03** Diagnose connector lookup and stale references
  - **M11.L01.T02** Reviewable changes
    - **M11.L01.T02.S01** Git workflow
      - **M11.L01.T02.S01.SS01** Feature branches and worktrees
      - **M11.L01.T02.S01.SS02** PR evidence, reviews and rollback
      - **M11.L01.T02.S01.SS03** Publish with a scoped, race-aware branch update

## M12 — Local Development Environment Integration

Prerequisites — M03, M11. Content implemented.

- **M12.L01** Preparing a reproducible workspace
  - **M12.L01.T01** Local developer tools
    - **M12.L01.T01.S01** Environment setup
      - **M12.L01.T01.S01.SS01** Desktop, CLI and IDE workflows
      - **M12.L01.T01.S01.SS02** Windows paths, shells and project roots
      - **M12.L01.T01.S01.SS03** Start and attach a WebStorm Vite debugger
  - **M12.L01.T02** Dependency and test execution
    - **M12.L01.T02.S01** Verification environment
      - **M12.L01.T02.S01.SS01** SDKs, lockfiles and restore
      - **M12.L01.T02.S01.SS02** Debugging permissions and dependency drift
      - **M12.L01.T02.S01.SS03** Make a reproducible developer evidence packet

## M13 — AI-Assisted Software Development

Prerequisites — M07, M11–M12. Content implemented.

- **M13.L01** From issue to patch
  - **M13.L01.T01** Implementation plans
    - **M13.L01.T01.S01** Codebase intake
      - **M13.L01.T01.S01.SS01** Locate entry points and invariants
      - **M13.L01.T01.S01.SS02** Establish regression boundaries
      - **M13.L01.T01.S01.SS03** Ask for a patch proposal with protected behavior
  - **M13.L01.T02** Scoped delivery
    - **M13.L01.T02.S01** Implementation loop
      - **M13.L01.T02.S01.SS01** Small diffs and focused tests
      - **M13.L01.T02.S01.SS02** Human verification and release handoff
      - **M13.L01.T02.S01.SS03** Handle a partial implementation safely

## M14 — Application Architecture and Code Generation

Prerequisites — M13. Content implemented.

- **M14.L01** Design before generation
  - **M14.L01.T01** Architectural constraints
    - **M14.L01.T01.S01** System design
      - **M14.L01.T01.S01.SS01** Contracts, boundaries and failure handling
      - **M14.L01.T01.S01.SS02** Architecture decisions and trade-offs
      - **M14.L01.T01.S01.SS03** Keep provider failures outside the domain contract
  - **M14.L01.T02** Generating across layers
    - **M14.L01.T02.S01** Full-stack slices
      - **M14.L01.T02.S01.SS01** ASP.NET Core service and React client
      - **M14.L01.T02.S01.SS02** Typed contracts, error shapes and persistence
      - **M14.L01.T02.S01.SS03** Coordinate an incremental full-stack release

## M15 — Debugging, Testing and Code Review

Prerequisites — M13–M14. Content implemented.

- **M15.L01** Evidence-driven diagnosis
  - **M15.L01.T01** Debugging
    - **M15.L01.T01.S01** Reproduction and diagnosis
      - **M15.L01.T01.S01.SS01** Minimal fixtures and observations
      - **M15.L01.T01.S01.SS02** Hypotheses and counterexamples
      - **M15.L01.T01.S01.SS03** Separate environment failures from product behavior
  - **M15.L01.T02** Verification and review
    - **M15.L01.T02.S01** Review workflow
      - **M15.L01.T02.S01.SS01** Unit, integration and browser checks
      - **M15.L01.T02.S01.SS02** Evidence-based severity and regression review
      - **M15.L01.T02.S01.SS03** Choose a release gate after review

## M16 — Agents, Automation and Task Orchestration

Prerequisites — M09, M13, M15. Content implemented.

- **M16.L01** Orchestrating multi-step work
  - **M16.L01.T01** Agent boundaries
    - **M16.L01.T01.S01** Control loop
      - **M16.L01.T01.S01.SS01** State, budgets and stop conditions
      - **M16.L01.T01.S01.SS02** Approval gates and idempotent effects
      - **M16.L01.T01.S01.SS03** Choose deterministic and delegated steps deliberately
  - **M16.L01.T02** Scheduled workflows
    - **M16.L01.T02.S01** Operational ownership
      - **M16.L01.T02.S01.SS01** Triggers and recurring tasks
      - **M16.L01.T02.S01.SS02** Retries, handoff and monitoring
      - **M16.L01.T02.S01.SS03** Use a canary schedule and a stop mechanism

## M17 — OpenAI API and Programmatic Integration

Prerequisites — M02, M12, M14. Content implemented.

- **M17.L01** Integrating an application
  - **M17.L01.T01** Responses API
    - **M17.L01.T01.S01** Lifecycle
      - **M17.L01.T01.S01.SS01** Requests, responses and streaming
      - **M17.L01.T01.S01.SS02** Identity, configuration and telemetry
      - **M17.L01.T01.S01.SS03** Consume stream events as a state machine
  - **M17.L01.T02** .NET integration
    - **M17.L01.T02.S01** Adapter design
      - **M17.L01.T02.S01.SS01** Cancellation, rate limits and retries
      - **M17.L01.T02.S01.SS02** Fixture adapters and integration tests
      - **M17.L01.T02.S01.SS03** Set adapter telemetry and service budgets

## M18 — Structured Outputs and Function Calling

Prerequisites — M16–M17. Content implemented.

- **M18.L01** Typed interaction
  - **M18.L01.T01** Structured output contracts
    - **M18.L01.T01.S01** Schema consumption
      - **M18.L01.T01.S01.SS01** Strict schemas and deserialization
      - **M18.L01.T01.S01.SS02** Refusals, incomplete output and versioning
      - **M18.L01.T01.S01.SS03** Test contract compatibility across layers
  - **M18.L01.T02** Tool calls
    - **M18.L01.T02.S01** Execution protocol
      - **M18.L01.T02.S01.SS01** Correlation and result submission
      - **M18.L01.T02.S01.SS02** Validation, authorization and effect handling
      - **M18.L01.T02.S01.SS03** Control parallelism, retries and effect reconciliation

## M19 — Retrieval-Augmented Generation (RAG)

Prerequisites — M08, M17–M18. Content implemented.

- **M19.L01** Designing grounded answers
  - **M19.L01.T01** Ingestion and indexing
    - **M19.L01.T01.S01** Retrieval inputs
      - **M19.L01.T01.S01.SS01** Chunking, metadata and freshness
      - **M19.L01.T01.S01.SS02** Tenant filters and access control
      - **M19.L01.T01.S01.SS03** Run a governed vector-store search
  - **M19.L01.T02** Query and evaluation
    - **M19.L01.T02.S01** Evidence pipeline
      - **M19.L01.T02.S01.SS01** Retrieval, ranking and citation
      - **M19.L01.T02.S01.SS02** Abstention, evaluation and failure analysis
    - **M19.L01.T02.S02** Operational verification
      - **M19.L01.T02.S02.SS01** Release an index change without mixing revisions

## M20 — Model Context Protocol (MCP)

Prerequisites — M09, M18. Content implemented.

- **M20.L01** Interoperability and trust
  - **M20.L01.T01** Protocol boundaries
    - **M20.L01.T01.S01** MCP concepts
      - **M20.L01.T01.S01.SS01** Host, client and server roles
      - **M20.L01.T01.S01.SS02** Tools, resources and capability discovery
      - **M20.L01.T01.S01.SS03** Distinguish stateless and handshake revisions
  - **M20.L01.T02** Integration design
    - **M20.L01.T02.S01** Operations and testing
      - **M20.L01.T02.S01.SS01** Authentication, consent and timeouts
      - **M20.L01.T02.S01.SS02** Contract tests and controlled tool exposure
    - **M20.L01.T02.S02** Recovery across requests
      - **M20.L01.T02.S02.SS01** Verify scoped handles and recover unknown effects

## M21 — Enterprise Security, Privacy and Governance

Prerequisites — M09, M16–M20. Content implemented.

- **M21.L01** Governing assistant use
  - **M21.L01.T01** Information protection
    - **M21.L01.T01.S01** Security controls
      - **M21.L01.T01.S01.SS01** Data classification and least privilege
      - **M21.L01.T01.S01.SS02** Untrusted retrieved instructions and egress restrictions
      - **M21.L01.T01.S01.SS03** Design a policy matrix and independent denial test
  - **M21.L01.T02** Governance and audit
    - **M21.L01.T02.S01** Policy operations
      - **M21.L01.T02.S01.SS01** Retention, approvals and evidence
      - **M21.L01.T02.S01.SS02** Incident handling and workspace ownership
    - **M21.L01.T02.S02** Continuous governance
      - **M21.L01.T02.S02.SS01** Verify a policy change with canaries and rollback

## M22 — Reliability, Evaluation and Optimization

Prerequisites — M15, M17–M21. Content implemented.

- **M22.L01** Measuring product behavior
  - **M22.L01.T01** Offline and online evaluation
    - **M22.L01.T01.S01** Evaluation design
      - **M22.L01.T01.S01.SS01** Representative datasets and rubrics
      - **M22.L01.T01.S01.SS02** Release gates and drift signals
    - **M22.L01.T01.S02** Evaluation execution
      - **M22.L01.T01.S02.SS01** Compute separate quality and latency summaries
  - **M22.L01.T02** Operational budgets
    - **M22.L01.T02.S01** Optimization
      - **M22.L01.T02.S01.SS01** Quality, cost and latency
      - **M22.L01.T02.S01.SS02** Reliability, fallback and recovery
    - **M22.L01.T02.S02** Budget ownership
      - **M22.L01.T02.S02.SS01** Profile the bottleneck before tuning

## M23 — Advanced Engineering Workflows

Prerequisites — M11–M16, M21–M22. Content implemented.

- **M23.L01** Scaling engineering collaboration
  - **M23.L01.T01** Multi-repository delivery
    - **M23.L01.T01.S01** Coordinated releases
      - **M23.L01.T01.S01.SS01** Interface migrations and compatibility windows
      - **M23.L01.T01.S01.SS02** Ownership and dependency sequencing
    - **M23.L01.T01.S02** Release controls
      - **M23.L01.T01.S02.SS01** Pin workflow definitions and preview behavior
  - **M23.L01.T02** Specialized review workflows
    - **M23.L01.T02.S01** Repeatable quality systems
      - **M23.L01.T02.S01.SS01** Review evidence and triage
      - **M23.L01.T02.S01.SS02** Reusable automation and human checkpoints
      - **M23.L01.T02.S01.SS03** Hand off parallel work with revision-aware checkpoints

## M24 — Practical Enterprise Projects

Prerequisites — M13–M23. Content implemented.

- **M24.L01** Build a grounded internal assistant
  - **M24.L01.T01** C# and React capstone
    - **M24.L01.T01.S01** Implementation
      - **M24.L01.T01.S01.SS01** ASP.NET Core adapter and typed UI
      - **M24.L01.T01.S01.SS02** Tenant-scoped retrieval and abstention
    - **M24.L01.T01.S02** Release verification
      - **M24.L01.T01.S02.SS01** Fixtures and acceptance tests
      - **M24.L01.T01.S02.SS02** Rollout, ownership and incident drill
- **M24.L02** Maintain an AI-assisted tutorial
  - **M24.L02.T01** IT Tutorial capstone
    - **M24.L02.T01.S01** Content lifecycle
      - **M24.L02.T01.S01.SS01** Course fixtures and stable IDs
      - **M24.L02.T01.S01.SS02** Preview, independent review and rollback
    - **M24.L02.T01.S02** Independent acceptance
      - **M24.L02.T01.S02.SS01** Create a capstone evidence package

## Terminology and maintenance

Product features are subject to the current plan, workspace controls, permissions and environment. Verify the applicable documentation again when writing each topic. M09 covers app and connector capabilities within the plugin ecosystem, research and computer use, custom GPT availability and migration, and skills. M17–M20 distinguish ChatGPT product features from API contracts.

- [Plugins in ChatGPT](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt)
- [Deep research in ChatGPT](https://help.openai.com/en/articles/10500283-deep-research-in-chatgpt)
- [Custom GPT migration FAQ](https://help.openai.com/en/articles/20001519-custom-gpt-retirement-and-migration-faq)
- [Skills in ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)
- [Responses API reference](https://developers.openai.com/api/reference/responses/overview)
- [Function calling](https://developers.openai.com/api/docs/guides/function-calling)
- [Model Context Protocol](https://developers.openai.com/api/docs/mcp)
