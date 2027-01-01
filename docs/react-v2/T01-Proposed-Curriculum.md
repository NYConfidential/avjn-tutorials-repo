# T01 Proposed curriculum

React TypeScript V2 retains modules **1–16** and every stable content and assessment ID from the React tutorial. T01 registers the copied outline as version 2. The plan adds a complete independent TypeScript track in modules **17–32** and capstones in **33–35**. Names such as TS01 are planning labels. JSON IDs and route ancestors stay numeric.

## Reading paths and ordering

- **React.** Start at module 1 and progress through 8, then take 10–16 in order. Use existing module 9 as a language reference and follow the indicated standalone TypeScript chapters when more depth is needed. Complete modules 34–35 after core and advanced React.
- **TypeScript.** Start at module 17 and progress through 32, then complete module 33. Examples and required work use plain TypeScript on Node or the browser platform. JavaScript prerequisites are introduced where needed. There is no React dependency for examples, exercises or assessments in this track.
- Keep the single curriculum menu ordered **1–35**. Prefix the titles of 17–32 with “TypeScript” and the titles of 33–35 with “Capstone.” Add start and continuation guidance to visible prose and verify actual cross-reference rendering. Keep module 9 and legacy language subsections reachable with their original IDs.
- Within each track, reserve stable numeric IDs from the outset. For a new module use `lessons/module-NN.json`, `quizzes/module-NN.json` and `interview/module-NN.json`, with `N` as the curriculum ID. For new children of existing modules, use the next unused numeric segment under the existing parent. Preserve existing assessment IDs and code-example positions when revising or appending blocks. Retain useful material where it is canonical and use concise cross-references when integrating overlapping legacy coverage.

## Independent TypeScript track

The independent track is complete through T02D, covering curriculum IDs 17–32 with 78,614 instructional words. The [T02A report](T02A-Completion-Report.md), [T02B report](T02B-Completion-Report.md), [T02C report](T02C-Completion-Report.md) and [T02D report](T02D-Completion-Report.md) record module counts and validation. The table retains the original T01 allocations.

The budget is **78,000 instructional words**, with acceptance at **60,000–90,000** using the baseline measurement scope. The chapter sequence starts with execution and basic modeling, then covers abstraction, boundaries, packaging and production. Target roughly 95–125 substantive subsections across the track, with the final count driven by the learning objectives. Module 33 is applied practice outside the required track word budget.

| ID | Chapter and required depth | Practice and planned visual | Words |
| --- | --- | --- | ---: |
| 17 | **Execution model and toolchain.** JS runtime versus checker, type erasure, source maps, compile/output inspection, Node and browser choice, reproducible project setup. | Diagnose a program that typechecks and fails at runtime, then compare check, transpile and execute paths. Pipeline diagram and runtime/compile failure table. | 4,000 |
| 18 | **Everyday types and data shapes.** Primitives, literal widening, nullish values, arrays, readonly tuples, objects, index signatures, interfaces and aliases. | Model invoice input and report rows under strict indexed access. Type-shape decision table. | 4,500 |
| 19 | **Control flow and domain modeling.** Discriminants, narrowing, inferred/explicit predicates, assertion signatures, exhaustiveness, brands and absence semantics. | Implement a state machine with illegal-transition checks and an unknown payload. Decision graph and state diagram. | 5,000 |
| 20 | **Functions and asynchronous contracts.** Signatures, contextual typing, callbacks, overloads, rest tuples, receiver typing, promises, cancellation and async iteration. | Build an abortable worker queue with deterministic ordering and typed errors. Sequence diagram and callback/iterator comparison. | 5,000 |
| 21 | **Generics and inference.** Constraints, defaults, capture, variance, method bivariance, const parameters and NoInfer. | Design an event-bus API and test wrong event/payload substitutions. Assignability flowchart and variance matrix. | 5,000 |
| 22 | **Objects, classes and runtime semantics.** Composition, classes as types and values, #private, readonly, abstract contracts, initialization, decorators and reflection limits. | Inspect emitted class behavior and compare constructor and factory designs. Initialization sequence and type/value table. | 4,500 |
| 23 | **Type transformations.** Indexed access, mapped and conditional types, key remapping, infer, template literals, recursion and the cost of complex types. | Implement a bounded transform and diagnose accidental distributivity. Transformation diagram and type-input/output table. | 5,500 |
| 24 | **Runtime boundaries and schema evolution.** unknown, safe decoding, parse versus validation errors, DTO conversion, versioning, OpenAPI and schema inference. | Decode feed versions with malformed and backwards-compatible fixture sets. Trust-boundary flowchart and compatibility matrix. | 5,500 |
| 25 | **Modules and runtime resolution.** ESM/CJS, resolution modes, export conditions, imports/aliases, type imports and side effects. | Repair a package that the editor accepts and Node rejects. Resolver flowchart and environment comparison. | 5,000 |
| 26 | **Declarations and public API design.** Declaration emit, ambient types, module augmentation, publishable API surfaces, consumer compatibility and type tests. | Publish locally packed output and verify it as ESM and from a supported second consumer configuration. Package boundary diagram and declarations matrix. | 4,500 |
| 27 | **Compiler configuration and build graphs.** Strictness family, exact optional values, indexed access, emit choices, project references, incremental builds and diagnostics. | Compare production and test TSConfigs, then trace an invalidation in a small workspace. Build dependency graph and diagnostic chart. | 5,000 |
| 28 | **Testing typed systems.** Runtime behavioral tests, type-level positive and negative tests, fixtures, contract compatibility, failure injection and CI checks. | Show that a type regression and runtime data regression produce different failed checks. Coverage matrix and workflow diagram. | 5,500 |
| 29 | **Application architecture.** Domain modeling, explicit errors, ports/adapters, transactional boundaries, dependency direction and versioned messages. | Implement a typed service and swap its storage/HTTP adapters using shared contract tests. Architecture diagram and failure table. | 5,000 |
| 30 | **Performance and maintainability.** Distinguish typecheck cost from runtime cost, profile compiler work, simplify public types, measure allocations and runtime paths. | Compare an expensive model and a simpler one under a documented fixture. Line/bar chart with diagnostic provenance. | 4,500 |
| 31 | **Migration and interoperability.** JSDoc, allowJs/checkJs, dependency typing, strictness adoption, JS consumers, public incompatibility and incremental rollout. | Upgrade a mixed JS/TS package without breaking its public behavior. Migration flowchart and rollout matrix. | 4,500 |
| 32 | **Delivery and operations.** Package layout, CI checks, reliable publishing, compatibility matrices, telemetry contracts, rollback and operational ownership. | Rehearse release and rollback for a versioned library and schema together. Release state diagram and compatibility table. | 5,000 |
| | **Total** | | **78,000** |

## React enrichment path

All baseline modules retain their route IDs. Module 9's language material is owned by T02, with React-specific JSX integration reviewed in T04. Applied TS within React examples continues to teach React behavior. The React budget is a **net** increase of 84,790 React words, approximately 45%. The acceptance band is 56,527–94,211 new React words after edits. Shared prerequisites and standalone TS have different budgets.

| Phase | IDs and instructional outcome | Practice evidence and visuals | Net React words |
| --- | --- | --- | ---: |
| T03 | **1–3.** Set up a project, trace purity/identity, reason about props and state, and build resilient forms. | Predict keyed state on reorder, fix stale state and test controlled and Action forms. Render/commit diagram, identity table and form state diagram. | 15,000 |
| T03 | **4–6.** Design effects, isolate store subscriptions and reason about routing/cache ownership. | Run teardown/race cases and test query invalidation/rollback. Effect and route sequences, cache state diagram and ownership table. | 17,000 |
| T03 | **7–8.** Design composable APIs, error boundaries and fallbacks. Ship a tested accessible application. | Reproduce a recoverable failure and verify keyboard behavior and CI artifacts. Error-boundary diagram, fallback table and release flowchart. | 7,000 |
| T04 | **10–11** and **9.3.2.2.3.** Trace rendering and priority, profile responsiveness, and reason about server/client execution. | Capture a performance trace and test streaming/hydration in pinned environments. Scheduling chart, timeline and server/client architecture diagram. | 13,000 |
| T04 | **12–13.** Apply browser constraints in React systems, build accessible widgets, and investigate failures. | Validate session transitions, focus and announcements. Session sequence, widget state diagram and observability table. | 9,000 |
| T04 | **14–16.** Build enterprise integration, rehearse migration, and defend design choices under constraints. | Exercise reconnect and rollbacks, migrate a package, and evaluate design trade-offs. Domain diagrams, architecture comparison and measured workload chart. | 15,000 |
| T05 | **34–35.** Integrate resilient client-side and server-rendered React systems. | Complete both capstones and demonstrate measurable React outcomes. Sequence/architecture figures, comparison tables and performance charts. | 8,790 |
| | **Total net increase** | | **84,790** |

## Capstones

| ID | Capstone | Deliverables and verification |
| --- | --- | --- |
| 33 | **TypeScript event ingestion and SDK.** Decode versioned events from unknown input, queue bounded work, and publish an SDK with explicit consumer contracts. | Local fixtures, runnable ingest CLI, negative type tests, decoder and retry tests, package consumer smoke checks, dependency and failure diagrams. |
| 34 | **React operations dashboard.** Build a typed list/data grid with URL-owned filters, progressive pagination, cache invalidation, optimistic updates and accessible focus management. | Seeded service, reproducible navigation, loading/error/rollback tests, keyboard audit and before/after trace at a specified row count and device profile. |
| 35 | **React streaming and release lab.** Stream a catalog shell with authenticated, uncached per-user data, generic UI fallback and independent route recovery. | Version-pinned framework setup, named cache and auth boundaries, tests for malformed data and expired sessions, accessibility review, telemetry evidence and rollback decision. |

## Teaching and assessment contract

- Each subsection gets 2 tasks for one focused objective, 3 for standard implementation and debugging, 4 for multiple interacting behaviors, and 5 for capstone or high-risk multi-boundary work. Every set includes practice and diagnosis or verification. Include constraints, starter context, a verifiable outcome and a complete reference solution for each task. Prefer one shared fixture per set when tasks are incremental.
- In the existing exercise prompt, number the tasks and place matching hints in `hints`. Add the reference solutions as ordered `codeExamples` with titles such as “Exercise 2 solution.” Give each solution a visible explanation of the mechanism, failure mode and expected outcome in the subsection prose. Use repository-supported code languages and attach representative expected output or concrete checks. Multi-file solutions declare exact file names and setup inside panels. Cover all carried-forward and new subsections in their owning phase.
- Aim for at least two meaningful visuals per enriched or new module and at least one visual in each capstone. Use decision flowcharts, sequences, dependency graphs, labeled charts and comparison tables across both tracks. Prefer figures that a prompt or exercise asks learners to interpret. Label units and datasets, give measured data provenance, and include accessible text and mobile rendering checks.
- Each topic needs the repository-required quiz and interview coverage. Balance scenario-based decisions and diagnosis with output prediction. Add a question that exercises a new failure mode and an interview follow-up that changes a design constraint per substantially changed topic, within existing counts. Verify the answer, rationale, snippets, related IDs and multiple-choice indices. Keep `checked` metadata aligned with actual review.
