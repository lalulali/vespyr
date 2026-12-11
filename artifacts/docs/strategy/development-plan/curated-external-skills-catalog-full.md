# Curated External Skills Catalog

> **Date:** 2026-12-10  
> **Status:** working catalog built from the complete deep audit. No registry changes applied yet.  
> **Source:** `external-skills-deep-audit.md` (1,129 skills across 12 repositories).

The audit produced **533 adoptable skills** out of 1,129. The other **595 rejected skills plus 1 skill merged into core** stay in the audit log and are not repeated here; they failed a hard gate, shipped unshippable code, required an absent runtime, duplicated an existing skill, or raised a safety issue.

Every adoptable skill is placed in one category and one subcategory. Inside each subcategory, the skill marked **★ Start here** is the best entry point for that job; the rest are supporting, specialized, or narrower. The "Similarity and selection" section records each cluster of competing skills and why the chosen one won. Entries marked _already in catalog_ were vetted before this audit and need no new registry work.

**How the best skill was chosen:** a clean boundary with no other kept skill covering the same job; no hard gate errors; fewer runtime or installation caveats; an explicit trigger and usable instructions; and, where a skill is already in the catalog, a preference for the version the audit already vetted.

## Top picks across categories

If you only add a small set, these are the highest-leverage entries: one clear job each, no hard gate error, and a boundary that does not depend on an absent runtime.

| Skill | Category | Why this one |
| :--- | :--- | :--- |
| `code-review-excellence` | Engineering | The broadest review rubric; the other review skills cover one side of the process. |
| `verification-loop` | Engineering | One generic build-to-diff gate that composes with any stack. |
| `architecture-decision-records` | Engineering | The canonical decision record; docs governance layers on top of it. |
| `postgresql-table-design` | Engineering | Schema design before query tuning; the other data skills assume this step. |
| `agent-harness-construction` | Engineering | The clearest guide to tool and observation design for agents. |
| `llm-evaluation` | Engineering | The evaluation baseline every LLM feature needs before tuning. |
| `rag-implementation` | Engineering | The end-to-end retrieval path; the other RAG skills tune one layer. |
| `security-and-hardening` | Security | Implementation-time secure coding across the OWASP Top 10. |
| `deployment-patterns` | Cloud | The deployment and release-strategy baseline behind the pipeline templates. |
| `terraform-module-library` | Cloud | Reusable module structure first; state operations come after. |
| `slo-implementation` | Cloud | Turns observability data into an actionable error budget and alerts. |
| `market-research` | Growth | Sourced research with a decision, not a summary. |
| `copywriting` | Growth | The page and campaign copy baseline; editing and voice are separate. |
| `seo-audit` | Growth | Technical SEO diagnosis before content or link tactics. |
| `startup-financial-modeling` | Strategy | The model every fundraising or board conversation depends on. |
| `pricing` | Strategy | The direct pricing method; offers and monetization build on it. |
| `design-system` | Product | The system-level design guide; patterns and tokens implement it. |
| `accessibility-compliance` | Product | Implementation guidance first; audits and screen-reader tests verify it. |
| `inspired-product` | Product | The discovery and product-team baseline for everything downstream. |
| `email-ops` | Communications | Real mailbox operations, not just copy generation. |

## Category summary

| Category | Adoptable | Share |
| :--- | ---: | ---: |
| Engineering & Performance | 246 | 46% |
| Growth & Marketing | 77 | 14% |
| Cloud, DevOps & Infrastructure | 56 | 11% |
| Strategy, Finance & Commercial | 57 | 11% |
| Product, UX & Design | 46 | 9% |
| Security, Risk & Compliance | 12 | 2% |
| Engineering, Communications Infrastructure | 7 | 1% |
| Output Style | 4 | 1% |
| pstack supplement | 28 | 5% |
| **Total** | **533** | **100%** |

## Engineering & Performance

**246 skills.**

### AI & ML engineering

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `llm-evaluation` (#218) | @ml-ai-engineer | Evaluates LLM applications with automated metrics, human assessment, LLM-as-judge modes and an evaluation-suite pattern with baselines and regression… |
| ★ `rag-implementation` (#220) | @ml-ai-engineer | Builds RAG systems: vector-store options, embedding models, dense, sparse, hybrid, multi-query and HyDE retrieval, reranking and a LangGraph… |
| ★ `ml-pipeline-workflow` (#233) | @ml-ai-ops | Orchestrates an end-to-end ML pipeline from ingestion through data validation, training, validation, deployment and monitoring, with… |
| ★ `finetuning-method-selection` (#226) | @ml-ai-engineer | Routes a fine-tuning request to RAG, prompting, SFT, DPO family, GRPO plus RLVR or continued pretraining based on data shape and off-ramps, with… |
| ★ `prompt-optimizer` (#835) | @ml-ai-engineer | Advisory pipeline that detects project context, intent, scope and missing information in a draft prompt, matches it to commands, skills, agents and a… |
| `benchmark` (#623) | @performance-engineer | Captures performance baselines and detects regressions across browser Core Web Vitals, API latency percentiles and build/test times, with… |
| `benchmark-optimization-loop` (#622) | @performance-engineer | Turns an improvement goal into a bounded, measured loop: fix success and hard constraints, establish a baseline, test one-hypothesis variants, and… |
| `bengali-nlp` (#624) | @developer | Provides Bengali text-processing patterns: NFC normalization, grapheme-safe truncation, conjunct handling, tokenization, script detection, collation,… |
| `checkpoint-promotion` (#223) | @ml-ai-engineer | Gates fine-tuned checkpoints through four stages — data quality, held-out drift suite, paired arena and canary — with a hard 5-point drift budget,… |
| `cost-aware-llm-pipeline` (#659) | @ml-ai-engineer | Combines model routing by task complexity, immutable budget tracking, narrow retry logic and prompt caching into one composable LLM API pipeline. |
| `dataset-curation` (#224) | @ml-ai-engineer | Prepares SFT, preference, GRPO and KTO datasets with correct templates, loss masking, packing inspection, synthetic-data rules and a six-field… |
| `embedding-strategies` (#215) | @ml-ai-engineer | Selects and tunes embedding models for RAG: a 2026 model comparison, chunking and preprocessing, normalization, batching, caching and multilingual… |
| `eval-harness-first` (#225) | @ml-ai-engineer | Builds the fine-tuning eval harness before training: trace coding into failure buckets, one grader per bucket, judge calibration with TPR and TNR,… |
| `foundation-models-on-device` (#712) | @developer | Apple FoundationModels patterns for iOS 26: availability checks, sessions, `@Generable` structured output, tool calling and snapshot streaming, all… |
| `grpo-rlvr-training` (#227) | @ml-ai-engineer | Configures GRPO training for verifiable tasks with a composite reward, a mandatory 50–100-output reward inspection, and DAPO, Dr.GRPO or GSPO… |
| `healthcare-eval-harness` (#731) | @qa-engineer | Patient-safety deployment gate: CDSS accuracy, PHI exposure and data integrity as 100% critical gates, plus clinical workflow and integration gates… |
| `hybrid-search-implementation` (#216) | @ml-ai-engineer | Combines vector and keyword retrieval with reciprocal rank fusion, weighted sums, cross-encoder reranking and cascades, with empirical weight tuning… |
| `langchain-architecture` (#217) | @ml-ai-engineer | Designs LangChain 1.x and LangGraph applications: typed state, durable execution, human-in-the-loop, memory types, agent patterns, tracing and a safe… |
| `lora-qlora-recipes` (#228) | @ml-ai-engineer | Configures LoRA and QLoRA SFT: all-linear target modules, alpha as twice rank, rank by task, Unsloth defaults, adapter choice and three concrete… |
| `ml-adoption-playbook` (#787) | @ml-ai-engineer | Guides adding a first machine-learning capability to a codebase that has none: frame the problem and mistake budget, check data readiness, decouple… |
| `mle-workflow` (#788) | @ml-ai-ops | A production ML engineering workflow: prediction and data contracts, reproducible training, offline promotion gates, model packaging, serving with… |
| `preference-optimization` (#229) | @ml-ai-engineer | Selects DPO, ORPO, KTO or SimPO by data shape, with production iterative on-policy DPO, μ−2σ pair construction and a low-leverage warning about… |
| `prompt-caching-strategy` (#834) | @ml-ai-engineer | Arranges reusable prompt content into a stable cache prefix while keeping changing questions and retrieval results in the suffix, then measures token… |
| `pytorch-patterns` (#838) | @ml-ai-engineer | PyTorch patterns for device-agnostic, reproducible training: model structure, training and validation loops, data loaders, checkpointing, mixed… |
| `quantized-export` (#230) | @ml-ai-ops | Exports a promoted checkpoint as merged safetensors, LoRA-only, GGUF with imatrix, FP8 or AWQ, with a mandatory 3–5 golden smoke test in the target… |
| `recsys-pipeline-architect` (#234) | @developer | Designs ranking and feed systems as a six-stage Source, Hydrator, Filter, Scorer, Selector and SideEffect pipeline, with explicit trade-offs and an… |
| `regex-vs-llm-structured-text` (#854) | @ml-ai-engineer | A regex-first decision framework for parsing structured text: regex extracts the deterministic majority, a confidence scorer flags weak items, and an… |
| `scientific-pkg-gget` (#868) | @data-analyst | A first-pass bioinformatics lookup workflow built on the `gget` CLI and Python package: gene and sequence lookup, BLAST/BLAT, structure and… |
| `self-eval` (#470) | @developer | Grades finished work on two axes — task ambition and execution quality — combines them via a fixed matrix, and requires a devil's-advocate case for… |
| `trace-to-training-data` (#231) | @ml-ai-engineer | Converts graded traces into SFT rows and DPO pairs with top-reward selection, expert corrections, step-level masking and μ−2σ rejection selection. |
| `vector-index-tuning` (#222) | @ml-ai-engineer | Tunes HNSW parameters, quantization and index selection by data size, with recall monitoring, tiered storage and reindexing planning. |
| `vision-sft` (#232) | @ml-ai-engineer | Fine-tunes vision-language models with a frozen vision tower and projector, LLM-only all-linear LoRA at lower rank, conditional last-six-layer… |

### Agent & harness engineering

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `agent-harness-construction` (#600) | @developer | Guides action-space and observation design for agents: tool granularity, typed tool responses, error-recovery contracts and context budgeting. |
| ★ `context-budget` (#653) | @developer | Routes live context queries to the provider's native meter and performs a bounded, read-only static installation audit only when explicitly requested. |
| ★ `mcp-server-patterns` (#785) | @architect | Design guidance for Node/TypeScript MCP servers: tools, resources, prompts, Zod validation, stdio versus Streamable HTTP transport, versioning and… |
| ★ `team-agent-orchestration` (#898) | @tech-lead | Defines an agent-Kanban model where each work item carries an owner, scope, state, evidence and merge gate, with branch or worktree isolation and a… |
| `agent-introspection-debugging` (#601) | @developer | Debugs failed agent runs through a four-phase loop: capture the failure, classify the pattern, take the smallest contained recovery action and write… |
| `agent-security-hardening` (#604) | @security-engineer | Hardens agent trust boundaries: untrusted input handling, identifier and URL validation, filesystem containment, credential protection and bounded… |
| `agent-sort` (#606) | @developer | Builds an evidence-backed install plan by sorting a repository's skills, commands, rules and hooks into always-loaded DAILY and searchable LIBRARY… |
| `context-and-decisions` (#652) | @architect | Governs a narrowly scoped domain-language CONTEXT.md and routes hard-to-reverse decisions to the existing ADR workflow instead of creating a second… |
| `context-engineering` (#947) | @developer | Structures agent context as a hierarchy from persistent rules files to transient conversation state, with packing strategies, a proactive context… |
| `council` (#662) | @founder | Convenes four advisors — Architect, Skeptic, Pragmatist and Critic — for ambiguous decisions, launching three fresh subagents with compact context to… |
| `dev-team` (#681) | @founder | Runs a preset four-persona session — PM, Architect, Developer and QA — as parallel analysis-only subagents, then synthesizes their responses with… |
| `dispatching-parallel-agents` (#927) | @tech-lead | Splits two or more independent test failures into one subagent per problem domain, gives each a self-contained brief with strict scope and output… |
| `documentation-lookup` (#690) | @developer | Fetches current library and framework documentation through the Context7 MCP instead of relying on training data, with a resolve-library-id then… |
| `dynamic-workflow-mode` (#692) | @tech-lead | Disciplines task-local harnesses for adaptive agents: objective, inputs, outputs, eval gate and handoff, with explicit action-to-tool bindings and… |
| `iterative-retrieval` (#750) | @architect | A four-phase pattern — dispatch, evaluate, refine, loop — for progressively narrowing context retrieval given to subagents that cannot predict what… |
| `loop-design-check` (#777) | @architect | Writes and reviews goal-oriented agent loops: machine-decidable exit conditions, boundaries against Goodhart-gaming, servo versus regulator types,… |
| `ralphinho-rfc-pipeline` (#846) | @tech-lead | Splits a large RFC into a multi-agent execution DAG of work units with dependencies and acceptance tests, runs research, plan, implement, test and… |
| `santa-method` (#864) | @qa-engineer | A post-generation verification layer where two independent reviewers grade the same output against one rubric and both must pass before it ships. |
| `strategic-compact` (#888) | @developer | Recommends manual context compaction at logical phase boundaries (after research, after a milestone, before a context shift) instead of relying on… |
| `token-budget-advisor` (#905) | @developer | Offers a 25/50/75/100% response-depth choice with token estimates before answering, then answers at the chosen level and keeps that level for the… |

### Backend, API & language guides

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `java-coding-standards` (#755) | @developer | Java 17+ coding conventions for Spring Boot and Quarkus services: framework detection from the build file, naming, immutability, Optional, streams,… |
| ★ `python-code-style` (#253) | @developer | Sets ruff and mypy or pyright configuration, PEP 8 naming, import order, Google-style docstrings and a Keep a Changelog structure. |
| ★ `typescript-advanced-types` (#210) | @developer | Teaches generics, conditional and mapped types, template literal types, utility types, type tests and pitfalls such as `any` overuse and deep… |
| ★ `api-and-interface-design` (#941) | @architect | Guides stable API and interface design: contract-first definitions, consistent error semantics, boundary validation, additive changes, naming… |
| `angular-developer` (#612) | @developer | Generates Angular code and guidance across components, signals, forms, DI, routing, ARIA, styling, testing and CLI, with version-aware defaults. |
| `api-connector-builder` (#613) | @developer | Adds one API connector by matching the host repo's existing integration layout, auth, error handling, pagination, registration and test style. |
| `async-python-patterns` (#250) | @developer | Covers asyncio event loops, coroutines, tasks, gather, cancellation, timeouts and the sync-versus-async decision, with a list of common mistakes such… |
| `auth-implementation-patterns` (#169) | @developer | Implements authentication and authorization: sessions, JWT, OAuth2 and OpenID Connect, RBAC, secure cookies, rate limiting, CSRF protection and MFA. |
| `bash-defensive-patterns` (#278) | @devops-engineer | Writes robust Bash with strict mode, quoting, `[[ ]]`, error traps, input validation, structured logs, dry-run mode, safe temp files and idempotency. |
| `bun-runtime` (#631) | @developer | Reference for Bun as runtime, package manager, bundler and test runner: when to prefer Bun over Node, migration steps, lockfile and audit behavior,… |
| `dotnet-patterns` (#691) | @developer | Idiomatic C# and .NET patterns: immutability, explicit nullability, dependency injection, async and cancellation, options, result type, EF Core… |
| `fastapi-templates` (#128) | @developer | Scaffolds FastAPI projects: recommended layout, dependency injection with `Depends`, async routes and database work, a pinned dependency list, and… |
| `go-concurrency-patterns` (#293) | @developer | Covers goroutines, channels, select, sync primitives, context cancellation, worker pools, errgroup and graceful shutdown in Go. |
| `kotlin-coroutines-flows` (#759) | @developer | Kotlin coroutines and Flow patterns for Android and KMP: structured concurrency, scope hierarchy, `StateFlow` and `SharedFlow`, dispatchers,… |
| `laravel-patterns` (#765) | @developer | Laravel architecture patterns: thin controllers with services and actions, scoped route bindings, Eloquent models and query objects, migrations, form… |
| `memory-safety-patterns` (#294) | @developer | Prevents use-after-free, double-free, leaks, overflow, dangling pointers and data races with RAII, ownership, smart pointers and sanitizers. |
| `modern-javascript-patterns` (#208) | @developer | Covers ES6+ features — destructuring, spread, async/await, modules, iterators, generators and functional patterns — with best practices and pointers… |
| `nestjs-patterns` (#798) | @developer | NestJS backend patterns for module and controller structure, DTO validation with class-validator, guards, interceptors, exception filters,… |
| `nodejs-backend-patterns` (#209) | @developer | Builds Node.js services with Express or Fastify: middleware, error handling, auth, validation, structured logging, rate limiting, connection pooling,… |
| `nodejs-keccak256` (#804) | @developer | Prevents Ethereum hashing bugs in JavaScript and TypeScript by distinguishing Node's NIST `sha3-256` from Ethereum Keccak-256, with ethers, viem and… |
| `python-anti-patterns` (#251) | @code-reviewer | A review checklist of Python mistakes: scattered retries, double retries, hardcoded config, exposed ORM types, bare exception swallowing, blocking in… |
| `python-background-jobs` (#252) | @developer | Designs Celery-style task queues with job IDs, persisted state, idempotent tasks, idempotency keys, retry policy, dead-letter queues and queue-depth… |
| `python-configuration` (#254) | @developer | Externalizes Python configuration into typed pydantic-settings objects, with fail-fast startup validation, dev defaults, namespace conventions and… |
| `python-design-patterns` (#255) | @architect | Applies KISS, single responsibility, separation of concerns, composition over inheritance and the rule of three, with troubleshooting for large… |
| `python-error-handling` (#256) | @developer | Validates inputs early, converts external data to domain types, defines specific exception hierarchies, preserves error context and handles partial… |
| `python-packaging` (#258) | @developer | Packages Python libraries with source layout, PEP 621 metadata in pyproject.toml, build backends, wheels and publishing to PyPI or private registries. |
| `python-performance-optimization` (#259) | @performance-engineer | Profiles Python with timeit, cProfile and memory tools, then optimizes hot paths with better data structures, caching, generators and batching. |
| `python-project-structure` (#260) | @developer | Organizes Python projects with one concept per file, explicit `__all__` interfaces, flat hierarchies, test placement options and layered or… |
| `python-resilience` (#261) | @developer | Implements bounded retries with tenacity, exponential backoff and jitter, exception and HTTP-status whitelists, timeouts and retry logging. |
| `python-resource-management` (#262) | @developer | Manages connections, files and streams with sync and async context managers, unconditional cleanup, ExitStack and careful exception suppression. |
| `python-type-safety` (#264) | @developer | Applies annotations, modern union syntax, generics, protocols, type narrowing and strict mypy or pyright checking. |
| `rails-patterns` (#844) | @developer | Rails 7.1+/8.x structural patterns: the app directory contract, skinny controllers, service, form and query objects, background jobs, ViewComponent,… |
| `rust-async-patterns` (#295) | @developer | Implements Rust async with Tokio: futures, tasks, select, streams, JoinSet, cancellation, error propagation and Send bounds. |
| `shellcheck-configuration` (#280) | @devops-engineer | Configures ShellCheck in CI and pre-commit, with target-shell settings, error-code interpretation and documented suppressions. |
| `springboot-patterns` (#883) | @developer | Spring Boot backend patterns for thin REST controllers, layered services, Spring Data JPA repositories, DTO validation, centralized exception… |
| `swift-concurrency-6-2` (#890) | @developer | Explains Swift 6.2's Approachable Concurrency: async functions stay on the calling actor by default, `@concurrent` opts into background work,… |
| `tinystruct-patterns` (#904) | @developer | Patterns for the tinystruct Java framework: transport-neutral `@Action` routes run through the generated `bin/dispatcher`, plus JSON with `Builder`… |
| `typing-exclusion-worker` (#1036) | @developer | Runs one assigned batch of Python typing-debt work: removes named modules from the mypy exclusion list in `pyproject.toml`, fixes the typing errors… |
| `uv-package-manager` (#265) | @devops-engineer | Uses uv for fast installs, virtual environments, interpreter pinning, lockfiles, dependency groups and migration from pip or Poetry. |

### Frontend, mobile & UI engineering

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `react-patterns` (#848) | @developer | Idiomatic React 18/19 patterns for component purity, hooks discipline, state placement, Server/Client boundaries, Suspense and error boundaries, form… |
| ★ `nextjs-app-router-patterns` (#194) | @developer | Builds Next.js 14+ App Router apps: rendering modes, file conventions, Server Components, streaming, parallel routes, data fetching and Server… |
| ★ `vue-patterns` (#919) | @developer | Vue 3 Composition API guidance covering feature-first layout, `<script setup>` components, composables, Pinia stores, Vue Router, render performance,… |
| ★ `mobile-android-design` (#299) | @developer | Builds Android interfaces with Material Design 3 and Jetpack Compose: theming, navigation, adaptive layouts, accessibility and common Compose… |
| `android-clean-architecture` (#611) | @developer | Structures Android and Kotlin Multiplatform modules: domain UseCases and repositories, data layer with Room, SQLDelight and Ktor, Koin/Hilt injection… |
| `angular-migration` (#190) | @developer | Migrates AngularJS to Angular through big-bang, incremental hybrid or vertical-slice strategies, with directive-to-component, service and routing… |
| `compose-multiplatform-patterns` (#645) | @developer | Compose Multiplatform and Jetpack Compose patterns for KMP projects: ViewModel state, type-safe navigation, slot-based composables, `expect`/`actual`… |
| `flutter-dart-code-review` (#711) | @code-reviewer | A library-agnostic Flutter and Dart code review checklist: Dart idioms, widget and state patterns, performance, testing, accessibility, security and… |
| `migrate-radix-to-base` (#1065) | @developer | A conservative procedure for moving shadcn wrappers, hand-rolled Radix compositions and their consumers to `@base-ui/react`, with a golden-pair-first… |
| `migrate-to-shoehorn` (#996) | @developer | Migrates TypeScript test files from `as` type assertions to `@total-typescript/shoehorn`, replacing faked whole objects with `fromPartial()`,… |
| `mobile-ios-design` (#300) | @developer | Builds iOS interfaces with Apple Human Interface Guidelines and SwiftUI: stack and grid layouts, NavigationStack and TabView, SF Symbols, Dynamic… |
| `nextjs-turbopack` (#803) | @developer | Next.js 16+ tooling guidance: Turbopack as the default dev bundler, file-system caching, webpack fallback, bundle analysis and the `middleware.ts` to… |
| `nuxt4-patterns` (#806) | @developer | Nuxt 4 patterns for hydration safety, SSR-safe `useFetch` and `useAsyncData` data fetching, `routeRules` rendering strategy, lazy hydration and… |
| `react-modernization` (#193) | @developer | Upgrades React apps: version-by-version breaking changes, class-to-hooks and HOC-to-custom-hook conversions, React 18 root API, batching, transitions… |
| `react-native-architecture` (#195) | @developer | Architects React Native apps with Expo Router: project layout, Expo versus bare trade-offs, navigation, native modules, offline-first storage and… |
| `react-native-design` (#301) | @developer | Styles React Native apps with StyleSheet, React Navigation, Reanimated worklets, Gesture Handler, FlatList and platform-specific code. |
| `react-state-management` (#196) | @developer | Chooses and implements React state solutions across local, global, server, URL and form state, with Redux Toolkit, Zustand, Jotai and React Query… |
| `swift-actor-persistence` (#889) | @developer | Shows how to build a thread-safe local persistence layer in Swift with an actor-backed generic repository: an in-memory cache keyed by ID, atomic… |
| `swiftui-patterns` (#892) | @developer | Modern SwiftUI patterns for state management with `@Observable`, view composition and subview extraction, type-safe `NavigationStack` routing, lazy… |
| `ui-demo` (#909) | @developer | Records a polished walkthrough video of a web app with Playwright through a discover, rehearse, record sequence: inspect real selectors first, verify… |
| `vite-patterns` (#918) | @developer | Reference patterns for Vite projects: config structure, plugins, HMR, environment variables, proxy setup, library mode, dependency pre-bundling,… |

### Data & persistence

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `postgresql-table-design` (#168) | @architect | Designs PostgreSQL schemas: data types, keys, constraints, index types, partitioning, JSONB indexing, MVCC gotchas and safe schema evolution on a… |
| ★ `sql-optimization-patterns` (#178) | @performance-engineer | Optimizes SQL with EXPLAIN and EXPLAIN ANALYZE, index types, query rewrites, join ordering, statistics and slow-query monitoring. |
| ★ `database-migration` (#191) | @developer | Runs schema and data migrations across Sequelize, TypeORM and Prisma with additive column changes, zero-downtime renames, transactional rollbacks and… |
| ★ `jpa-patterns` (#757) | @developer | JPA and Hibernate patterns for Spring Boot: entity and relationship design, N+1 prevention, DTO projections, transactions, pagination, indexing,… |
| ★ `redis-patterns` (#853) | @developer | Redis patterns for data-structure choice, cache-aside and write-through caching, tag invalidation, distributed locks, fixed and sliding-window rate… |
| `airflow-dag-patterns` (#164) | @developer | Builds Airflow DAGs with idempotent, atomic and incremental tasks, dependency patterns, sensors, TaskFlow, local testing and deployment guidance. |
| `clickhouse-io` (#638) | @data-analyst | ClickHouse patterns for schema design, MergeTree engine selection, analytical queries, batch ingestion, materialized views, query-log monitoring and… |
| `content-hash-cache-pattern` (#651) | @developer | Caches expensive file-processing results by SHA-256 content hash so moves are hits, edits auto-invalidate and a separate service layer wraps the pure… |
| `cqrs-implementation` (#132) | @architect | Separates command and query models: command and query handlers, events, projectors, denormalized read models, eventual consistency and consistency… |
| `data-quality-frameworks` (#165) | @developer | Implements data quality with Great Expectations, dbt tests and data contracts across six quality dimensions, with a testing pyramid and CI… |
| `database-schema-designer` (#447) | @architect | Turns requirements into normalized tables, relationships, RLS policies, indexes, seed data and Mermaid ERDs with migration steps. |
| `dbt-transformation-patterns` (#166) | @developer | Organizes dbt projects into sources, staging, intermediate and marts layers with naming conventions, tests, documentation and incremental… |
| `event-store-design` (#133) | @architect | Designs event stores: append-only immutable streams, per-stream and global ordering, optimistic concurrency, subscriptions, idempotent writes and a… |
| `mybatis-patterns` (#794) | @developer | MyBatis and MyBatis-Spring guidance for mapper registration, XML and annotation SQL, result maps, safe dynamic SQL, service-layer transactions,… |
| `mysql-patterns` (#795) | @developer | MySQL and MariaDB patterns for schema and index design, upserts, keyset pagination, JSON and full-text fields, short transactions with lock ordering,… |
| `postgres-patterns` (#825) | @developer | Compact PostgreSQL quick reference for index choice, data types, composite, covering and partial indexes, optimized RLS policies, UPSERT, keyset… |
| `prisma-patterns` (#828) | @developer | Prisma ORM patterns for TypeScript backends: schema and index design, `include` versus `select`, transactions, cursor pagination, soft delete,… |
| `projection-patterns` (#135) | @developer | Builds read models from event streams: live, catchup, persistent and inline projections, with idempotent replay, checkpoints, lag monitoring and… |
| `spark-environment-setup` (#180) | @ml-ai-ops | Sets up ML training on DGX Spark hardware: container-first choices, pinned aarch64 and CUDA 13 wheels, the ABI rule for `libcudart` mismatches,… |
| `spark-optimization` (#167) | @performance-engineer | Tunes Spark jobs: adaptive query execution, partition sizing, broadcast joins, skew handling, Kryo serialization, memory settings and Spark UI… |

### Testing & verification

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `test-driven-development` (#934) | @developer | Enforces a RED-GREEN-REFACTOR loop for features and bug fixes: write one minimal test, watch it fail for the expected reason, write the smallest code… |
| ★ `verification-loop` (#914) | @qa-engineer | Runs a six-phase local gate after a change — build, type check, lint, tests with coverage, a secret/pattern grep and a diff review — then emits a… |
| ★ `e2e-testing-patterns` (#173) | @qa-engineer | Builds Playwright and Cypress suites: what belongs in E2E versus unit and integration tests, stable selectors, page objects, test independence,… |
| ★ `python-testing-patterns` (#263) | @qa-engineer | Builds pytest suites with AAA structure, naming conventions, fixtures, mocking, freeze-time, markers, coverage gates and retry-behavior tests. |
| `ai-regression-testing` (#610) | @qa-engineer | Writes regression tests for AI-assisted code: sandbox-mode API tests without a database, four recurring bug patterns and a test-first bug-check… |
| `api-test-suite-builder` (#437) | @qa-engineer | Scans API routes in Next.js, Express, FastAPI and Django REST, then generates test suites covering auth, validation, error codes, pagination, uploads… |
| `bats-testing-patterns` (#279) | @qa-engineer | Tests shell scripts with Bats: error conditions, dependency skips, shell-dialect compatibility, parallel execution, fixtures and CI integration. |
| `browser-qa` (#630) | @qa-engineer | Runs post-deploy UI verification through browser automation: console and network smoke checks, Core Web Vitals, form and auth interactions,… |
| `contract-first` (#657) | @architect | Coordinates parallel consumer and provider work through one authoritative machine-checkable contract — OpenAPI, AsyncAPI, Protobuf or JSON Schema —… |
| `cpp-testing` (#665) | @qa-engineer | C++ testing workflow with GoogleTest and GoogleMock under CMake and CTest: TDD loop, fixtures, mocks, coverage, sanitizers and flaky-test guardrails. |
| `csharp-testing` (#667) | @qa-engineer | C# and .NET testing patterns with xUnit, FluentAssertions, NSubstitute, WebApplicationFactory integration tests, Testcontainers and a… |
| `django-verification` (#687) | @qa-engineer | Runs a phased Django verification loop — environment, lint and type checks, migrations, tests with coverage targets, security scans, settings and… |
| `fsharp-testing` (#717) | @qa-engineer | F# testing patterns with xUnit, FsUnit, Unquote and FsCheck property-based testing, plus mocking and ASP.NET Core integration tests. |
| `godot-testing` (#721) | @qa-engineer | Layered Godot 4 testing: a zero-dependency headless check scene, gdUnit4 and GUT suites, signal assertions, cheap boot checks and a CI sketch. |
| `laravel-verification` (#769) | @qa-engineer | A sequential pre-merge and pre-deploy verification loop for Laravel: environment and Composer checks, lint and static analysis, tests with coverage,… |
| `module-regression` (#790) | @qa-engineer | Maintains a `REGRESSION.md` ledger of each module's downstream consumers and executable acceptance command, then runs the changed module and every… |
| `perl-testing` (#820) | @qa-engineer | Perl testing patterns with Test2::V0 and Test::More, the `prove` runner, subtests, mocking, Devel::Cover coverage gates and a red-green-refactor… |
| `quarkus-verification` (#843) | @qa-engineer | A phased verification loop for Quarkus services: build, static analysis, tests with JaCoCo coverage, OWASP and container scans, native compilation,… |
| `react-testing` (#850) | @developer | Behavior-focused React component and hook testing with React Testing Library, Vitest/Jest, MSW network mocking and axe accessibility assertions, plus… |
| `springboot-tdd` (#885) | @developer | Test-driven development for Spring Boot with JUnit 5, Mockito, MockMvc, `@WebMvcTest`, `@DataJpaTest`, Testcontainers and JaCoCo coverage, covering… |
| `springboot-verification` (#886) | @qa-engineer | A phased Spring Boot verification loop — build, static analysis, tests with JaCoCo coverage, OWASP dependency and secret scans, optional formatting,… |
| `swift-protocol-di-testing` (#891) | @developer | Makes Swift code testable by putting file-system, network and external-API access behind small `Sendable` protocols, injecting production defaults… |
| `temporal-python-testing` (#137) | @developer | Tests Temporal workflows with pytest: unit tests using time-skipping, integration tests with mocked activities, replay testing for determinism, local… |
| `test-collaboration` (#903) | @qa-engineer | Builds a TEST-ID registry linking requirements, rules, risks and bugs to executable evidence, with controlled test levels and purposes,… |
| `verification-before-completion` (#937) | @qa-engineer | Requires a fresh, fully read verification command before any claim of success: identify the command that proves the claim, run it completely, check… |
| `web3-testing` (#144) | @developer | Tests Solidity contracts with Hardhat and Foundry: fixtures, time manipulation, gas checks, fuzzing, mainnet forking, account impersonation and… |

### Architecture & code quality

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `code-review-excellence` (#171) | @code-reviewer | Teaches effective review practice: a four-phase review process, actionable feedback examples, difficult-conversation patterns, a PR comment template… |
| ★ `clean-architecture` (#4) | @architect | Explains the Dependency Rule: source code points inward from frameworks to use cases to entities, so business rules stay testable without a database,… |
| ★ `architecture-decision-records` (#183) | @architect | Writes and maintains ADRs: when to write one, a five-state lifecycle, directory layout and index, three template types, a review checklist and… |
| ★ `change-impact` (#634) | @tech-lead | Maps the impact surface of a change from real dependencies before implementation, then reconciles the actual diff against the declared plan… |
| `adversarial-reviewer` (#397) | @code-reviewer | Reviews a diff through three hostile personas — Saboteur, New Hire and Security Auditor — then deduplicates findings, promotes issues seen by two or… |
| `architecture-patterns` (#131) | @architect | Applies Clean Architecture, Hexagonal Architecture and DDD: inward dependency rules, ports and adapters, bounded contexts, aggregates and value… |
| `cavecrew` (#1043) | @tech-lead | Standalone decision guide for when to delegate code location, one- to two-file edits and diff review to three compressed-output subagents instead of… |
| `caveman-review` (#1053) | @code-reviewer | A formatting layer for code-review comments: one line per finding with location, problem and fix, optional severity prefixes, a drop-list of hedging… |
| `clean-code` (#5) | @developer | Sets rules for readable code: intention-revealing names, small single-purpose functions, guard clauses instead of nested conditions, exceptions… |
| `code-review` (#967) | @code-reviewer | Reviews the diff since a user-supplied fixed point along two deliberately separate axes: Standards (the repo's documented coding standards plus a… |
| `code-review-and-quality` (#944) | @code-reviewer | Runs a five-axis code review — correctness, readability, architecture, security and performance — with severity-labelled findings, structural… |
| `code-simplification` (#945) | @developer | Simplifies working code without changing behavior: Chesterton's fence before removal, concrete complexity signals, incremental passes with tests… |
| `code-tour` (#639) | @technical-writer | Writes CodeTour `.tour` JSON files: persona-targeted walkthroughs with verified file and line anchors, step types for directories, files, selections,… |
| `codebase-design` (#968) | @architect | Defines an exact vocabulary for designing deep modules — module, interface, implementation, depth, seam, adapter, leverage and locality — with… |
| `codebase-onboarding` (#640) | @developer | Reconnaissances an unfamiliar codebase from manifests and configs, maps architecture and conventions, then produces an onboarding guide and a starter… |
| `ddia-systems` (#15) | @architect | Helps choose and run a data system: data models, storage engines, replication, partitioning, isolation levels, write skew, batch and stream… |
| `documentation-and-adrs` (#950) | @technical-writer | Writes ADRs, README, API docs and changelogs, and checks whether a document has drifted from the code it describes by comparing the last commits that… |
| `domain-driven-design` (#19) | @architect | Models code around the business: ubiquitous language, bounded contexts and context maps, entities versus value objects, small aggregates, domain… |
| `hexagonal-architecture` (#734) | @architect | Designs, implements and refactors Ports and Adapters systems with domain boundaries, dependency inversion, use-case orchestration and per-boundary… |
| `improve-codebase-architecture` (#974) | @architect | Surfaces architectural friction as deepening opportunities: scope the scan by YAGNI and recent commit hot spots, use a fresh sub-agent to find… |
| `living-docs-governance` (#774) | @technical-writer | A maintain-phase practice that assigns existing project docs four non-overlapping roles — constitution, map, status, history — wires the active… |
| `microservices-patterns` (#134) | @architect | Designs service boundaries by business capability or DDD subdomain, with a strangler-fig migration path, sync and async communication,… |
| `module-governance` (#789) | @technical-writer | Sets up or maintains a business module's local agent instructions and pointers to domain context, after discovering the real boundary, separating… |
| `multi-reviewer-patterns` (#122) | @code-reviewer | Coordinates parallel code reviews across security, performance, architecture, testing and accessibility dimensions, with merge rules for duplicate… |
| `named-persona-adversarial-review` (#411) | @code-reviewer | Reviews a PR through two engineers and one product persona grounded in sourced principles, with confidence levels, a zero-finding burden and an… |
| `openapi-spec-generation` (#185) | @technical-writer | Creates OpenAPI 3.1 specs design-first, code-first or hybrid, with `$ref` reuse, examples, error documentation, security schemes and contract… |
| `perfect-docs` (#989) | @technical-writer | Defines the target state for a library documentation site: a quick start per mode, a Learn section that teaches concepts in learning-graph order,… |
| `pragmatic-programmer` (#49) | @developer | Applies seven craft meta-principles: DRY as knowledge rather than text, orthogonality, tracer bullets versus throwaway prototypes, design by… |
| `receiving-code-review` (#930) | @code-reviewer | Governs the receiving side of a review: read all feedback, restate it, verify it against the codebase, evaluate it for this codebase, then respond… |
| `refactoring-patterns` (#51) | @developer | Turns vague "clean this up" requests into named, behavior-preserving transformations: a smell catalog, Extract Method and its siblings, moving… |
| `remove-technical-debt` (#54) | @tech-lead | An eight-phase, no-rewrite journey to pay down debt in a large aged codebase: build a safety net, apply named refactorings, raise legibility, deepen… |
| `requesting-code-review` (#931) | @code-reviewer | Requests a review by collecting base and head SHAs, dispatching a reviewer subagent with a filled template and precisely crafted context rather than… |
| `saga-orchestration` (#136) | @architect | Coordinates distributed transactions without two-phase commit: ordered action and compensation commands, idempotent steps, per-step timeouts,… |
| `source-driven-development` (#962) | @developer | Detects exact framework versions from dependency files, fetches the specific official documentation page, implements the documented pattern and cites… |
| `system-design` (#59) | @architect | Designs scalable systems from requirements: a four-step process, back-of-the-envelope QPS and storage estimates, building blocks, database scaling,… |
| `workflow-orchestration-patterns` (#138) | @architect | Designs durable Temporal workflows: workflow versus activity boundaries, determinism constraints, idempotency, timeouts, heartbeats, child workflows,… |
| `working-with-legacy-code` (#66) | @developer | Applies Feathers' legacy-code method: the change algorithm, seams, characterization tests and golden masters, sprout/wrap, dependency-breaking… |

### Debugging & reliability

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `debugging-strategies` (#172) | @developer | Applies the scientific method to debugging: reproduction, information gathering, hypothesis formation, binary search and logging, with playbooks for… |
| ★ `parallel-debugging` (#123) | @developer | Debugs with Analysis of Competing Hypotheses: six failure-mode categories, evidence strength tiers, confidence levels, a four-step arbitration… |
| `diagnosing-superpowers` (#926) | @developer | Turns a complaint about a past session into an evidence-backed report: it narrows the problem with the owner, resolves transcript paths, dispatches… |
| `focused-fix` (#452) | @developer | Repairs a whole broken feature in five ordered phases — scope, trace inbound/outbound dependencies, diagnose, fix, verify — with a three-strike… |
| `triage` (#983) | @product-manager | Moves issues and external pull requests through a small state machine of category and state roles, verifies claims against the codebase, grills… |

### Performance & reliability

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `high-perf-browser` (#27) | @performance-engineer | Explains web speed from the network up: DNS, TCP and TLS round trips, HTTP/1.1 versus 2 versus 3, the critical rendering path, caching layers, Core… |
| ★ `performance-optimization` (#958) | @performance-engineer | Runs a measure, identify, fix, verify, guard loop for slow frontend and backend paths, with Core Web Vitals thresholds and concrete fixes for N+1… |
| `bazel-build-optimization` (#170) | @devops-engineer | Optimizes Bazel builds in large monorepos: targets and labels, fine-grained BUILD files, pinned dependencies, remote caching, visibility rules and… |
| `error-handling-patterns` (#174) | @developer | Handles errors across languages: exceptions versus Result types, recoverable versus unrecoverable failures, wrapping with context, resource cleanup,… |

### DevEx & delivery tooling

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `git-advanced-workflows` (#175) | @developer | Uses interactive rebase, cherry-pick, bisect, worktrees and reflog for history cleanup and recovery, with `--force-with-lease`, backup branches and… |
| ★ `task-coordination-strategies` (#125) | @tech-lead | Decomposes work by layer, component, concern or file ownership; designs dependency graphs around the critical path; specifies task descriptions with… |
| ★ `issue-review` (#749) | @code-reviewer | Triages one GitHub issue against a pinned, verified revision: fetch, classify, check code and prior fixes, find duplicates, assign severity and… |
| `agentic-engineering` (#607) | @developer | Runs engineering work with agents: completion criteria before execution, 15-minute task units, model-tier routing, eval-first loops, session strategy… |
| `ai-debt-detector` (#283) | @code-reviewer | Audits AI-generated code for specific blind spots: swallowed errors, orphaned resources, untested edge cases, hallucinated imports and architectural… |
| `brownfield-retrospective` (#629) | @tech-lead | Audits a slice of an existing codebase, reconstructs the decisions that produced it, records a four-axis gap register and executes fixes forward… |
| `changelog-automation` (#184) | @technical-writer | Automates changelogs from Conventional Commits: Keep a Changelog format, commit message examples, semantic versioning and release-note structure. |
| `conventional-commit-review` (#658) | @developer | Drafts a Conventional Commits message from the staged diff by measuring the repository's own subject-line norms, with explicit breaking-change… |
| `dependency-upgrade` (#192) | @developer | Plans major dependency upgrades: semantic-version review, audits, compatibility matrices, staged one-major-at-a-time updates, test strategy, Renovate… |
| `deprecation-and-migration` (#949) | @architect | Decides what to deprecate and moves consumers safely: advisory versus compulsory sunsetting, replacement-first rules, strangler/adapter/feature-flag… |
| `ecc-guide` (#695) | @technical-writer | Answers questions about ECC by reading the current repository surface — agents, skills, commands, hooks, rules, install profiles and docs — rather… |
| `ecc-recipes` (#697) | @technical-writer | Maps a described workflow to an ECC command group with run order and stop condition, or lists command families read live from the commands directory;… |
| `file-conversion` (#189) | @developer | Converts local files with installed tools — FFmpeg, ImageMagick, Pandoc, LibreOffice and Python — with format inspection, route selection, original… |
| `finishing-a-development-branch` (#929) | @developer | Runs the full test suite, detects whether the checkout is a normal repo or a worktree, then offers a fixed menu — merge locally, push and open a PR,… |
| `incremental-implementation` (#955) | @developer | Delivers changes as thin vertical slices: implement the smallest complete piece, test, verify, commit, then continue. |
| `monorepo-management` (#176) | @devops-engineer | Sets up monorepos with pnpm workspaces, Turborepo, Nx and Lerna, covering shared configs, dependency graphs, changesets publishing and… |
| `nx-workspace-patterns` (#177) | @devops-engineer | Configures Nx workspaces with library types, tags and module boundaries, affected commands, remote caching and generators. |
| `parallel-feature-development` (#124) | @tech-lead | Splits a feature into parallel work streams with file ownership by directory, module or layer, a one-owner-per-file rule, read-only interface… |
| `terminal-ops` (#901) | @developer | An evidence-first operator loop: resolve the repo path, branch and mode, read the failing surface before editing, keep the fix narrow, and report… |
| `turborepo-caching` (#179) | @devops-engineer | Configures Turborepo caching: task graphs, inputs and outputs, local and remote caches, filters, a self-hosted cache example and cache-miss debugging. |
| `wayfinder` (#984) | @tech-lead | Charts a loose idea too large for one session as a shared map of decision tickets on the issue tracker, then resolves one ticket at a time until the… |

### Security engineering

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `security-requirement-extraction` (#275) | @security-engineer | Turns threats into functional, non-functional and constraint requirements with traceability, testability, priority and risk level, plus acceptance… |
| ★ `threat-mitigation-mapping` (#277) | @security-engineer | Maps threats to preventive, detective and corrective controls across network, application, data, endpoint and process layers, with defense-in-depth… |
| `attack-tree-construction` (#273) | @security-engineer | Builds attack trees with OR, AND and leaf nodes, attributes each step by cost, time, skill and detection likelihood, and uses the tree for defense… |
| `stride-analysis-patterns` (#276) | @security-engineer | Applies STRIDE across spoofing, tampering, repudiation, information disclosure, denial of service and elevation of privilege, with a question and… |

### Research & reverse engineering

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `protocol-reverse-engineering` (#271) | @security-engineer | Captures and dissects network protocols with Wireshark, tshark, tcpdump, mitmproxy and Scapy, then documents message structure and validates… |
| ★ `binary-analysis-patterns` (#269) | @security-engineer | Reads compiled code: control-flow idioms, arrays and structs, string and arithmetic patterns, variable, signature and type recovery, plus Ghidra and… |
| `anti-reversing-techniques` (#268) | @security-engineer | Identifies anti-debugging, obfuscation and virtualization checks and gives platform-specific bypass and detection strategies for authorized analysis. |
| `grounded-vault` (#186) | @technical-writer | Maintains a three-layer Markdown vault — immutable `raw/`, compiled `wiki/`, archived superseded pages — where every number and quote links to its… |
| `hads` (#187) | @technical-writer | Defines the Human-AI Document Standard: `[SPEC]`, `[NOTE]`, `[BUG]` and `[?]` blocks, a required header and AI reading manifest, plus generation and… |
| `search-first` (#871) | @developer | A research-before-coding workflow that checks the repository, package registries, available MCP tools, installed skills and GitHub before writing a… |

### Domain-specific engineering

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `defi-amm-security` (#677) | @security-engineer | Security checklist for Solidity AMM contracts, liquidity pools and swaps: CEI ordering, donation and inflation attacks, oracle manipulation,… |
| ★ `godot-gdscript-patterns` (#198) | @developer | Builds Godot 4 games in GDScript: node and scene architecture, signals, exports, onready references, state machines and optimization patterns. |
| ★ `healthcare-cdss-patterns` (#729) | @security-engineer | Patterns for clinical decision support: drug interaction checking, dose validation, NEWS2/qSOFA scoring, alert severity and patient-safety testing… |
| `defi-protocol-templates` (#141) | @developer | Provides Solidity templates for staking rewards, a simple AMM, governance and flash loans, with reward-per-token accounting, liquidity shares, a 0.3%… |
| `embedded-iot-mentor` (#404) | @developer | Guides embedded and IoT projects from idea to a breadboard MVP: MCU choice, hardware and firmware paths, where readings are seen, time and cost, and… |
| `evm-token-decimals` (#705) | @developer | Prevents decimal-mismatch bugs across EVM chains: runtime `decimals()` lookup, caching by chain and address, bridged-token precision drift and… |
| `godot-patterns` (#720) | @developer | Idiomatic Godot 4 GDScript patterns: static typing, call-down/signal-up scene design, resources for data, autoloads, input actions and lifecycle… |
| `healthcare-emr-patterns` (#730) | @product-designer | EMR/EHR patterns: single-page encounter flow, clinical templates with red flags, medication safety, locked encounters with addenda, lab display and… |
| `nft-standards` (#142) | @developer | Implements ERC-721 and ERC-1155 contracts, metadata on IPFS or on-chain, EIP-2981 royalties, soulbound tokens and dynamic NFTs. |
| `solidity-security` (#143) | @security-engineer | Covers smart-contract security: reentrancy, overflow, access control, checks-effects-interactions ordering, Hardhat attack tests and audit… |
| `unity-ecs-patterns` (#199) | @developer | Uses Unity DOTS: entities, components, systems, archetypes and chunks, with ISystem over SystemBase, Burst compilation, entity command buffers and… |

## Growth & Marketing

**77 skills.**

### Campaign orchestration

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `marketing-campaign` (#782) | @product-manager | End-to-end launch campaign orchestration: audience research, positioning, then landing page, email, social, short-form video and ad copy with a… |
| `marketing-council` (#95) | @founder | Convenes a simulated board of twelve marketers, seats 3–5 with a required dissenter, maps genuine disagreements and synthesizes a recommendation with… |
| `marketing-ideas` (#96) | @product-manager | Draws from a library of 139 marketing ideas, filtered by stage, budget and timeline, with a quick-reference category table and a guerrilla-marketing… |
| `one-page-marketing` (#48) | @product-manager | Fills a 3x3 marketing grid across Before, During and After the customer journey, using the PVP Index to pick one niche, lead magnets to capture the… |
| `scorecard-marketing` (#55) | @product-manager | Builds quiz and assessment lead funnels: concept hook, email captured before questions, scored categories, dynamic results by tier, and… |

### Positioning & brand

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `obviously-awesome` (#47) | @product-manager | Runs April Dunford's five-step positioning process: real competitive alternatives, unique attributes, the "so what?" value mapping, best-fit… |
| ★ `made-to-stick` (#42) | @product-manager | Uses the Heath brothers' SUCCESs checklist — Simple, Unexpected, Concrete, Credible, Emotional, Stories — to make messages understood and remembered,… |
| `contagious` (#7) | @product-manager | Uses Jonah Berger's STEPPS to design word-of-mouth: social currency, triggers, high-arousal emotion, visibility, practical value and stories. |
| `hooked-ux` (#28) | @product-manager | Builds habit loops with Nir Eyal's Hook Model: internal trigger, dead-simple action, variable reward, and investment that loads the next trigger. |
| `influence-psychology` (#35) | @product-manager | Applies Cialdini's seven principles — reciprocity, commitment, social proof, authority, liking, scarcity and unity — to product and copy, with an… |
| `marketing-psychology` (#99) | @product-manager | A library of mental models for marketing — first principles, JTBD, inversion, anchoring, social proof, scarcity, loss aversion, Fogg's B=MAP,… |

### Content, copy & brand

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `copywriting` (#83) | @product-manager | Writes page copy with a three-situation diagnosis — blank, real voice, or point edit — a three-question gate for every line, a long AI-tell… _(already in catalog)_ |
| ★ `article-writing` (#616) | @product-manager | Writes long-form articles, guides and newsletters in a voice derived from supplied examples: concrete lead, proof over adjectives, banned AI cliches… |
| ★ `brand-voice` (#628) | @product-manager | Derives a reusable writing-style profile from real source material — posts, essays, emails and site copy — and reuses it across content and outreach… |
| `brand-discovery` (#627) | @product-manager | Runs a resumable, multi-session brand identity interview across eight modules using laddering, 5 Whys and projective techniques, persisting module… |
| `brand-guidelines` (#496) | @product-designer | Builds or audits brand systems across colors, typography, logo rules, imagery and tone, with a concrete audit checklist and an Anthropic identity… |
| `content-strategy` (#80) | @product-manager | Plans content around pillars and topic clusters: searchable versus shareable, an information-gain gate before writing a searchable piece, a… |
| `copy-editing` (#82) | @product-manager | Edits existing marketing copy through seven sequential sweeps — clarity, voice, so-what, prove-it, specificity, emotion, zero-risk — plus an AI-tell… |
| `hundred-million-offers` (#29) | @founder | Designs a Grand Slam Offer with Alex Hormozi's Value Equation: dream outcome, perceived likelihood, time delay and effort, plus objection-killing… |
| `internal-narrative` (#351) | @product-manager | Maintains one company story across employees, investors, customers and candidates, with contradiction detection, all-hands structure and crisis… |
| `storybrand-messaging` (#58) | @product-manager | Applies Donald Miller's SB7: customer as hero, brand as guide, a three-level problem, process and agreement plans, direct plus transitional CTAs,… |
| `writing-beats` (#992) | @product-manager | Assembles a fixed pile of raw material into an article as a choose-your-own-adventure journey of beats: settle prerequisites, offer candidate next… |
| `writing-fragments` (#993) | @product-manager | Runs a grilling session in explore mode to mine raw fragments from the user — sharp sentences, claims, vignettes, quotes, leading words — and append… |
| `writing-shape` (#994) | @product-manager | Shapes a fixed pile of raw material into an article block by block: settle prerequisites, draft competing openings, force the user to pick one, then… |

### SEO & discoverability

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `seo-audit` (#114) | @product-manager | Audits an existing site's technical and on-page SEO: title tags, headings, internal links, local and international SEO, hreflang, rankings movement… _(already in catalog)_ |
| ★ `ai-seo` (#70) | @product-manager | Gets content cited by AI answer engines: citation audits, extractable answer blocks, authority signals, agent-readable files such as `/pricing.md`… |
| `aso` (#72) | @product-manager | Audits App Store and Google Play listings across title, description, visuals, ratings, metadata and conversion signals, with brand-maturity tiers so… |
| `blog-writing-guide` (#1007) | @product-manager | Applies Sentry's engineering-blog standards to drafting and reviewing posts: a senior-developer voice, banned corporate phrases, a… |
| `directory-submissions` (#86) | @product-manager | Plans directory submissions in tiers with a readiness gate, per-tier positioning variants, a submission tracker, an agent-safe form-filling protocol,… |
| `free-tools` (#89) | @product-manager | Plans free calculators, graders, generators and analyzers as acquisition assets: ideation from pain points, a build-versus-buy choice, gating… |
| `link-building` (#94) | @product-manager | Earns backlinks and mentions by first checking whether links are the bottleneck, then choosing tactics by effort and quality, with prospect… |
| `programmatic-seo` (#106) | @product-manager | Builds SEO pages at scale from templates and data across twelve playbooks, with a unique-value-per-page rule, data defensibility hierarchy,… |
| `schema` (#113) | @product-manager | Adds, fixes and validates JSON-LD schema markup: type selection per page, rich-result eligibility and Search Console error resolution. |
| `site-architecture` (#116) | @product-manager | Plans or restructures a website: page hierarchy, navigation, URL patterns, internal linking, platform choice and migration with redirect preservation. |

### Social, ads & distribution

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `social` (#118) | @product-manager | Produces organic social content across LinkedIn, X, Instagram, TikTok and Facebook: posts, threads, carousels, short-form video scripts, content… |
| ★ `video` (#119) | @product-manager | Produces marketing video: choosing between screen recording, AI avatars, generated footage and templates, plus product demos, Veo, Sora, HeyGen,… |
| `ads` (#69) | @product-manager | Runs and audits paid ads on Google, Meta and LinkedIn: channel choice, account structure, budget splits, the 2026 creative-versus-targeting split,… |
| `co-marketing` (#75) | @product-manager | Finds and scores partners, classifies five partnership types, brainstorms joint campaigns, drafts outreach and agreements, and measures results. |
| `community-marketing` (#77) | @product-manager | Builds and grows communities: shared identity over product, the member-value flywheel, launch from zero, ambassador programs, community-led support,… |
| `crosspost` (#666) | @product-manager | Adapts one primary version into platform-native posts for X, LinkedIn, Threads and Bluesky, preserving voice and forbidding verbatim duplication or… |
| `events` (#88) | @product-manager | Plans webinars, conferences, dinners and talks around a single outcome, with the 20/80 before-and-after arc, event portfolio selection, pre-booked… |
| `influencer-marketing` (#91) | @product-manager | Vets creators by audience fit, structures deals and usage rights, enforces FTC disclosure, designs ambassador programs and measures cost per… |
| `public-relations` (#108) | @product-manager | Earns media coverage: story angles, journalist pitches, press releases, media lists, HARO replies, podcast guest prep, newsjacking, crisis statements… |
| `short-video-distribution` (#876) | @product-manager | Turns one rendered vertical video into platform-native TikTok, YouTube Shorts and Instagram Reels posts: checks the file, writes separate captions,… |

### Outbound & sales

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `cold-email` (#76) | @product-manager | Writes B2B cold email that reads like a peer: personalization tied to the problem, subject lines, follow-up cadence, deliverability setup, reply… |
| `cold-start-problem` (#6) | @founder | Explains how to launch a product that is worthless until other users arrive: pick one small atomic network, serve the hard side first, tip network… |
| `connections-optimizer` (#649) | @product-manager | Rebalances a user's X and LinkedIn network with review-first prune queues, add/follow recommendations, warm-path ranking and channel-specific drafts… |
| `emails` (#87) | @product-manager | Designs automated email sequences — welcome, nurture, re-engagement, onboarding, billing — with one job per email, reference-routed templates, an… |
| `predictable-revenue` (#50) | @founder | Builds a B2B outbound machine: seeds/nets/spears, dedicated SDR and AE roles, Cold Calling 2.0 referral emails, ANUM qualification, standardized… |
| `prospecting` (#107) | @product-manager | Turns an ICP definition into a verified, scored lead sheet across four branches — SaaS, general B2B, local small business, and early-stage demand… |
| `revops` (#111) | @product-manager | Designs revenue operations: lifecycle stages, MQL and SQL definitions, fit-plus-engagement scoring, routing, handoff SLAs, pipeline stages and CRM… |
| `sales-enablement` (#112) | @product-manager | Creates collateral reps actually use: decks, one-pagers, objection libraries, demo scripts, talk tracks, battle cards, proposals and win-loss… |
| `sms` (#117) | @product-manager | Plans SMS, MMS and WhatsApp programs: number types, per-segment economics, opt-in, sequence templates, WhatsApp windows and TCPA, A2P 10DLC, GDPR and… |
| `social-graph-ranker` (#881) | @product-manager | A weighted graph-ranking engine for warm-intro discovery, bridge scoring and network-gap analysis across X and LinkedIn, with formulas for direct and… |

### Lifecycle & conversion

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `conversion-optimization` (#9) | @product-manager | A seven-phase journey from a leaking funnel to a tested fix: find the leak with numbers, research why people leave, fix message, offer, proof and… |
| ★ `ab-testing` (#67) | @data-analyst | Plans and reads A/B tests: hypothesis structure, sample-size tables, primary and guardrail metrics, the no-peeking rule, correct reading of p-values… |
| `analytics` (#71) | @data-analyst | Sets up and audits tracking: event naming, GA4 and GTM, UTM conventions, revenue per visitor with matched windows, and data-quality rules that… |
| `attribution` (#73) | @data-analyst | Reconciles channel claims against a single source of truth: attribution models, MMM and incrementality, self-reported attribution, direct and… |
| `churn-prevention` (#74) | @product-manager | Reduces voluntary and involuntary churn: cancel flows with reason-matched save offers, exit surveys, health scores and risk signals, dunning… |
| `cro-methodology` (#13) | @product-manager | Gives a research-first way to raise conversion: map the funnel, mine real objections, build an Objection/Counter table, score fixes with ICE, and run… |
| `grow-app` (#22) | @product-manager | An eight-phase journey to stop users from signing up and disappearing: design a habit loop, fix activation, run weekly discovery, test cheap bets,… |
| `grow-website` (#24) | @product-manager | An eight-phase journey to monetize traffic a site already has: research why visitors leave, capture not-ready leads, clarify and stick the message,… |
| `improve-website` (#34) | @product-manager | An eight-phase pass over a live website that underperforms: diagnose why visitors leave with CRO, then fix usability, hierarchy, typography, message,… |
| `onboarding` (#101) | @product-manager | Gets new users to the aha moment: minimum path to value, one goal per session, activation definition from fully observed cohorts, checklists and… |
| `paywalls` (#102) | @product-manager | Designs in-app upgrade moments: feature gates, usage limits, trial expiry, screen components, timing rules, an escape hatch and mobile subscription… |
| `popups` (#103) | @product-manager | Designs popups, modals, slide-ins and banners: triggers, formats, close-button and mobile rules, frequency capping, GDPR and accessibility… |
| `referrals` (#109) | @product-manager | Designs referral, affiliate and review programs: incentives, commissions and payouts, partner operations, review-platform rules, "made with" badges… |
| `signup` (#115) | @product-manager | Improves signup, registration and trial-start flows: field minimization, social auth, single-step versus multi-step, error handling, mobile input… |

### Market & customer research

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `market-research` (#781) | @researcher | Decision-oriented market, competitor, investor and technology research with sourced claims, TAM/SAM/SOM estimates, contrarian evidence and a… |
| ★ `customer-research` (#85) | @user-researcher | Synthesizes customer research in three modes — analyze existing assets, mine public sources, run interviews and surveys — with confidence labels,… _(already in catalog)_ |
| `benchmark-methodology` (#621) | @researcher | Scores a scoped competitor set into comparable profile cards using nine weighted dimensions with 1–5 evidence-anchored rubrics and a client-specific… |
| `competitive-intel` (#340) | @product-manager | Tracks competitors across eight dimensions, builds battlecards and positioning maps, and runs win/loss interviews with a defined cadence. |
| `competitive-platform-analysis` (#643) | @researcher | Scopes a competitive landscape: establishes the client positioning brief, populates generic competitor axes, tiers candidates as Direct / Adjacent /… |
| `competitive-report-structure` (#644) | @product-manager | Assembles scored competitor profile cards into a decision-grade report: executive summary, multi-axis landscape map, tiers, benchmarking matrix, deep… |
| `competitor-profiling` (#78) | @researcher | Produces dated competitor profiles from live pages, reviews and SEO data, with raw data saved by date and a hard separation between observed facts,… |
| `competitors` (#79) | @product-manager | Writes and audits comparison and alternative pages: four page formats, centralized competitor data, honest claims with "as of" dates, and an asset… |
| `social-evidence-research` (#163) | @user-researcher | Turns public or authorized social material into a report where every claim cites the exact inspected part, with evidence records, duplicate grouping,… |

## Cloud, DevOps & Infrastructure

**56 skills.**

### Cloud architecture & networking

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `network-config-validation` (#801) | @devops-engineer | Pre-deployment checks for router and switch configuration: dangerous commands, duplicate IPs, subnet overlaps, stale ACL and route-map references,… |
| ★ `homelab-network-readiness` (#736) | @devops-engineer | A read-only readiness checklist for home-lab VLAN segmentation, local DNS filtering and VPN access, with inventory, trust zones, staged change… |
| `cisco-ios-patterns` (#635) | @devops-engineer | Reviews Cisco IOS and IOS-XE configuration: read-only `show` commands, wildcard masks, ACL placement, interface hygiene and before/after… |
| `connectivity-triage` (#203) | @devops-engineer | Localizes an active macOS connectivity failure through bounded `networkQuality`, `ping`, `scutil --dns`, `dig`, `traceroute`, `nettop` and curl phase… |
| `homelab-network-setup` (#737) | @devops-engineer | A home-lab network planning guide covering gateway, switch and access-point roles, non-conflicting IP ranges, DHCP reservations, `home.arpa` naming,… |
| `homelab-pihole-dns` (#738) | @devops-engineer | Pi-hole deployment and operation on a home network: Docker or bare-metal install, blocklist management, DNS-over-HTTPS through cloudflared, DHCP… |
| `homelab-vlan-segmentation` (#739) | @devops-engineer | VLAN segmentation implementation for home networks on UniFi, pfSense/OPNsense and MikroTik, with trunk and access ports, SSID-to-VLAN mapping,… |
| `hybrid-cloud-networking` (#153) | @devops-engineer | Connects on-premises networks to AWS, Azure, GCP and OCI with VPN and dedicated links, hub-and-spoke and multi-region patterns, BGP routing,… |
| `istio-traffic-management` (#154) | @devops-engineer | Configures Istio routing, canary weights, circuit breakers, retries, timeouts, traffic mirroring, fault injection and ingress gateways through… |
| `linkerd-patterns` (#155) | @devops-engineer | Sets up Linkerd with ServiceProfiles, TrafficSplits, server authorization policies, HTTPRoute routing, multi-cluster links and automatic mTLS, with… |
| `mtls-configuration` (#156) | @security-engineer | Implements mutual TLS for service-to-service traffic: certificate hierarchy, short-lived workload certificates, gradual migration from permissive to… |
| `multi-cloud-architecture` (#157) | @architect | Compares compute, storage, database and messaging services across AWS, Azure, GCP and OCI, and gives four architecture patterns, a cloud-agnostic… |
| `netmiko-ssh-automation` (#799) | @devops-engineer | Python Netmiko patterns for read-only command collection, bounded batch SSH, TextFSM parsing and guarded configuration changes with timeouts and… |
| `network-bgp-diagnostics` (#800) | @devops-engineer | Read-only BGP troubleshooting: neighbour state interpretation, peer reachability, route-policy and AS-path inspection, with a parser pattern and a… |
| `network-interface-health` (#802) | @devops-engineer | Diagnoses interface errors, drops, CRCs, flapping and duplex or speed mismatches from counter trends on routers, switches and Linux hosts. |
| `service-mesh-observability` (#158) | @devops-engineer | Observes Istio and Linkerd deployments through metrics, traces and logs, with golden signals, trace propagation, sampling rates, exemplars and… |

### Containers & Kubernetes

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `k8s-manifest-generator` (#213) | @devops-engineer | Generates Kubernetes Deployments, Services, ConfigMaps, Secrets and PVCs with resource limits, health checks, specific image tags, non-root security… |
| ★ `k8s-security-policies` (#214) | @security-engineer | Enforces pod security standards, default-deny NetworkPolicies, least-privilege RBAC, restricted security contexts, OPA Gatekeeper constraints and… |
| `platform-factory` (#824) | @devops-engineer | Builds deterministic OCI images from a compiled executable with the `pf` CLI, freezing dependencies, attaching SBOM and provenance evidence,… |
| `uncloud` (#911) | @devops-engineer | A command reference for the `uc` CLI that manages a self-hosted cluster of Docker services joined by a WireGuard mesh: bootstrap machines, deploy… |

### CI/CD & release

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `deployment-patterns` (#679) | @devops-engineer | Deployment strategies, multi-stage Dockerfiles, CI/CD pipelines, health checks, environment configuration, rollback and a production-readiness… |
| ★ `ci-cd-and-automation` (#943) | @devops-engineer | Sets up CI/CD quality gates — lint, types, tests, build, integration, security and bundle size — with GitHub Actions examples, secret handling,… |
| `canary-watch` (#632) | @devops-engineer | Watches deployed URLs after a release for HTTP status, console errors, network failures, Core Web Vitals, content loss, API health, static assets and… |
| `deployment-pipeline-design` (#148) | @devops-engineer | Designs multi-stage CI/CD pipelines with approval gates, security scans, deep readiness checks, canary and blue-green rollouts, automated rollback… |
| `git-workflow-and-versioning` (#953) | @developer | Teaches commit discipline: atomic commits, type-prefixed messages, short-lived branches, worktrees for parallel agents, pre-commit checks, bisect and… |
| `github-actions-templates` (#149) | @devops-engineer | Provides GitHub Actions workflow templates for testing, Docker builds, Kubernetes deploys, matrix builds, reusable workflows, security scans and… |
| `gitlab-ci-patterns` (#150) | @devops-engineer | Builds GitLab CI pipelines: multi-stage structure, caching, Docker builds, protected deployment variables, Terraform plans, security scanning and… |
| `gitops-workflow` (#211) | @devops-engineer | Implements ArgoCD and Flux workflows: the four OpenGitOps principles, app-of-apps, automated sync with prune and self-heal, canary and blue-green… |
| `production-audit` (#831) | @qa-engineer | Local-evidence production readiness audit that scores ship risk from the repo's changes, CI, runtime boundaries, data, payments, operations and… |
| `release-it` (#53) | @devops-engineer | Hardens production systems with stability patterns: circuit breakers, timeouts, bulkheads, backoff with jitter, capacity and load testing,… |

### IaC & environments

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `terraform-module-library` (#159) | @devops-engineer | Builds reusable Terraform modules for AWS, Azure, GCP and OCI with a standard file layout, input validation, version pinning, examples and Terratest… _(already in catalog)_ |
| `config-gc` (#646) | @devops-engineer | Scans a Claude Code configuration for redundant, stale, orphaned or low-value skills, memory, hooks, permissions, MCP servers and caches, then walks… |
| `config-health` (#647) | @devops-engineer | Monitors harness configuration integrity at startup: hook wiring, rule references and stale rules, with an opt-in per-tool mode, while listing… |
| `flox-environments` (#710) | @devops-engineer | Creates reproducible cross-platform development environments with Flox manifests: package pinning, hooks, services, language recipes and agent… |
| `terraform-patterns` (#902) | @devops-engineer | Covers Terraform and OpenTofu project layout, pinned providers, remote state with locking, typed variables, secrets, `for_each` over `count`, `moved`… |

### Observability & reliability

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `slo-implementation` (#238) | @devops-engineer | Defines SLIs and SLOs with error budgets, 28-day windows, Prometheus recording rules and fast and slow burn-rate alerts. |
| ★ `observability-and-instrumentation` (#957) | @devops-engineer | Teaches instrumentation written alongside a feature: define the on-call questions first, then add structured logs with correlation and entry-point… |
| `dashboard-builder` (#671) | @devops-engineer | Builds operational monitoring dashboards for Grafana and SigNoz from operator questions, with health, performance, resource and service sections and… |
| `distributed-tracing` (#235) | @devops-engineer | Implements Jaeger and Tempo tracing with sampling, context propagation, span tags, correlated logs and overhead monitoring. |
| `grafana-dashboards` (#236) | @devops-engineer | Builds Grafana dashboards with RED and USE methods, panel types, variables, alerts, provisioning and dashboard-as-code via Terraform or Ansible. |
| `incident-runbook-templates` (#204) | @devops-engineer | Builds incident runbooks with severity levels, a nine-section structure, escalation matrices, communication templates, prerequisite checks and… |
| `on-call-handoff-patterns` (#205) | @devops-engineer | Structures on-call shift handoffs: active incidents, ongoing investigations, recent changes, known issues and upcoming events, with a 30-minute… |
| `postmortem-writing` (#206) | @devops-engineer | Writes blameless postmortems: triggers, timeline, five-whys analysis with evidence, quick and full templates, a 60-minute facilitation guide and… |
| `prometheus-configuration` (#237) | @devops-engineer | Sets up Prometheus scraping, service discovery, relabeling, recording rules, alerting, retention, federation and long-term storage. |
| `python-observability` (#257) | @devops-engineer | Instruments Python with structlog JSON logs, standard fields, semantic levels, correlation IDs propagated through requests and golden signals. |

### Platform & delivery operations

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `project-flow-ops` (#833) | @devops-engineer | Triages GitHub issues and pull requests into merge, port/rebuild, close or park, decides which active work warrants a Linear task, and keeps the… |
| ★ `software-factory` (#991) | @devops-engineer | Provides the shared vocabulary for designing a software factory — tasks, runs, runners, ticket tracker, ticket source, git host, orchestrator and… |
| `agent-runtime-gateway-smoke-test` (#603) | @devops-engineer | Verifies a local agent API, temporary gateway tunnel and remote sandbox callback with a tool-free task, then restores the original app route. |
| `enterprise-agent-ops` (#701) | @ml-ai-ops | Operational controls for long-lived agent systems: runtime lifecycle, observability, least-privilege safety scopes and kill switches, rollout and… |
| `pr-link-issue` (#1023) | @developer | Appends a `#### Issues` block to the current PR's description with the GitHub issue and the Linear ticket pulled from the issue's `linear-linkback`… |
| `pr-writer` (#1025) | @developer | Writes or refreshes a reviewer-facing PR title and body from the full branch diff. |
| `setup-pre-commit` (#998) | @developer | Installs Husky, lint-staged and Prettier in the current repo, writes `.husky/pre-commit`, `.lintstagedrc` and a default `.prettierrc` when needed,… |
| `workspace-surface-audit` (#922) | @devops-engineer | Read-only audit of a repo's harness setup — config files, MCP servers, plugins, connectors, environment key names and installed skills — that reports… |

### Cost & operations

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `cost-optimization` (#152) | @devops-engineer | Optimizes cloud cost across AWS, Azure, GCP and OCI: rightsizing, reserved and spot capacity, tagging, lifecycle policies, budget alerts and a review… _(already in catalog)_ |
| `automation-audit-ops` (#617) | @devops-engineer | Builds an evidence-backed inventory of live automations — jobs, hooks, connectors, MCP servers and wrappers — then gives keep / merge / cut /… |
| `ecc-tools-cost-audit` (#698) | @devops-engineer | Evidence-first cost audit for the ECC Tools GitHub App: tracing webhook to queue to worker, finding PR multiplication, quota bypass, premium-model… |

## Strategy, Finance & Commercial

**57 skills.**

### Company strategy & validation

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `good-strategy-bad-strategy` (#21) | @founder | Builds and audits strategy with Richard Rumelt's kernel: an honest diagnosis, a guiding policy that rules things out, and coordinated actions. |
| ★ `lean-startup` (#40) | @founder | Lean Startup practice: Build-Measure-Learn planned backward, the validation ladder, MVP types, leap-of-faith assumptions, innovation accounting,… |
| ★ `traction-eos` (#63) | @founder | Runs EOS in a company: the six components, Vision/Traction Organizer, accountability chart and People Analyzer, weekly scorecard, IDS issue solving,… |
| `ai-decision-authority` (#493) | @founder | Places each marketing or GTM decision in one of three authority zones by reversibility, exposure and frequency, and governs the boundary between… |
| `ai-first-engineering` (#609) | @founder | Sets team process for AI-generated code: planning and eval coverage over typing speed, agent-friendly architecture, review focus, hiring signals and… |
| `blue-ocean-strategy` (#3) | @founder | Shows how to create a new market instead of fighting rivals on the same factors: the ERRC grid, Six Paths, three tiers of non-customers, and the… |
| `business-operations-skills` (#317) | @founder | Routes internal operations requests to six BizOps sub-skills by signal, with one forcing question when ambiguous and a bounded digest on return. |
| `change-management` (#331) | @founder | Applies an ADKAR adaptation to reorgs, pivots, tool switches and product kills, with resistance patterns, change-fatigue signals and communication… |
| `commercial-skills` (#383) | @founder | Routes commercial requests to seven sub-skills by signal, with one forcing question when ambiguous and a bounded digest on return. |
| `company-os` (#339) | @founder | Compares EOS, Scaling Up and OKR operating systems and specifies an accountability chart, weekly scorecard, meeting pulse, IDS issue resolution and… |
| `crossing-the-chasm` (#14) | @founder | Explains why tech products stall between early adopters and pragmatists, and how to cross: pick one narrow beachhead, build the whole product, change… |
| `culture-architect` (#347) | @founder | Turns values into observable behaviors, builds culture codes, runs health surveys and defines rituals by company stage. |
| `founder-coach` (#349) | @founder | Coaches founders through delegation, energy and calendar audits, blind spots, imposter syndrome, burnout and succession. |
| `grow-business` (#23) | @founder | A nine-phase journey from lucky months to a repeatable revenue engine: map the marketing machine, fix the offer, build outbound pipeline, engineer… |
| `growth-log` (#728) | @founder | Writes learning entries that extract a root cause, a transferable rule and a recognizable signal, with a 4–8 sentence template and a merge-duplicates… |
| `high-output-management` (#26) | @tech-lead | Turns Andy Grove's management practices into checks: measure output rather than activity, pair every quantity metric with a quality one, spend… |
| `improve-business` (#31) | @founder | An eight-phase turnaround for a business that has plateaued: diagnose the real challenge, install an execution rhythm, get the operator off the… |
| `lean-analytics` (#39) | @data-analyst | Chooses startup metrics from business model and stage: vanity versus actionable ratios, the One Metric That Matters, counter-metrics, a line in the… |
| `team-composition-analysis` (#291) | @founder | Plans startup headcount by stage with role priority, compensation benchmarks, equity allocation, org structure, hiring velocity and budget. |
| `team-topologies` (#60) | @tech-lead | Designs organizations for fast flow: Conway's law and the inverse maneuver, four team types, three interaction modes, cognitive-load limits, fracture… |

### Finance, billing & fundraising

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `startup-financial-modeling` (#289) | @founder | Builds 3–5 year startup financial models with cohort revenue, cost structure, cash flow, headcount, scenarios and fundraising integration. _(already in catalog)_ |
| ★ `pricing` (#104) | @founder | Sets SaaS pricing: value metrics, good-better-best tiers, the $10/$100/$1,000 starting rule, Van Westendorp and MaxDiff research, price-increase… _(already in catalog)_ |
| ★ `board-deck-builder` (#326) | @founder | Structures board decks and investor updates by executive owner, with a four-act narrative and explicit guidance on delivering bad news. _(already in catalog)_ |
| ★ `investor-materials` (#746) | @founder | Builds investor-facing assets — pitch deck, one-pager, memo, accelerator application, financial model and use-of-funds table — from one source of… |
| `backtesting-frameworks` (#266) | @data-analyst | Builds trading backtests that avoid look-ahead, survivorship, overfitting, selection and transaction-cost bias, with walk-forward analysis and… |
| `billing-automation` (#239) | @product-manager | Automates subscription billing: cycles, states, dunning retries, grace periods, proration, tax handling and usage-based charges. |
| `c-level-skills` (#328) | @founder | An index of the C-level advisory bundle: fourteen roles, board protocol, orchestration and cross-cutting skills, with a routing quick reference. |
| `customer-billing-ops` (#668) | @product-manager | Operates real customer billing cases — duplicate subscriptions, failed renewals, refund requests and missing self-serve controls — by classifying the… |
| `finance-billing-ops` (#709) | @data-analyst | Evidence-first revenue and billing truth workflow: sales snapshots, duplicate-charge diagnosis, team-seat reality checked against code, and pricing… |
| `investor-outreach` (#747) | @founder | Drafts investor-facing outreach: cold emails, warm intro blurbs and forwardable text, follow-ups, post-meeting updates and update emails, with… |
| `kpi-dashboard-design` (#147) | @data-analyst | Designs KPI dashboards: strategic, tactical and operational levels, SMART criteria, a summary-to-drilldown hierarchy, metric governance and… |
| `monetizing-innovation` (#45) | @founder | Designs the product around validated willingness to pay: WTP talks before specs freeze, the four failure modes, segmentation by WTP,… |
| `paypal-integration` (#240) | @developer | Integrates PayPal checkout, subscriptions, payouts and IPN handling, with client-side buttons, server-side capture and sandbox testing. |
| `risk-metrics-calculation` (#267) | @data-analyst | Calculates volatility, VaR, CVaR, drawdown, Sharpe and Sortino across time horizons with rolling analysis and stress testing. |
| `startup-metrics-framework` (#290) | @founder | Defines stage-appropriate metrics for SaaS, marketplace, consumer and B2B startups: unit economics, retention, burn multiple and investor reporting. |
| `stripe-integration` (#242) | @developer | Implements Stripe Checkout Sessions, Payment and Setup Intents, webhooks, subscriptions, customer management, refunds, SCA and Connect marketplaces. |
| `stripe-integration-expert` (#428) | @developer | Builds Stripe subscriptions, trials, proration, usage billing, checkout, customer portal and idempotent webhook handlers, and debugs delivery… |

### Legal & contracts

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `contract-and-proposal-writer` (#312) | @founder | Drafts jurisdiction-aware contracts, proposals, SOWs, NDAs and MSAs for US, EU, UK and DACH, with GDPR addenda and docx conversion steps. _(already in catalog)_ |
| ★ `gdpr-data-handling` (#202) | @security-engineer | Implements GDPR processing: personal-data categories, six Article 6 legal bases, data-subject rights with a one-month response window, consent rules,… |
| `employment-contract-templates` (#201) | @founder | Drafts employment contracts, offer letters, handbooks, NDAs and non-competes, with an at-will versus contract decision map and jurisdiction warnings. |
| `esign-field-placement` (#703) | @security-engineer | A written contract for placing signature fields in a web e-signature composer using numeric Location coordinates, with origin/scale calibration,… |
| `pci-compliance` (#241) | @security-engineer | Covers PCI DSS v4.0.1's twelve requirements, merchant levels, prohibited data, tokenization, encryption at rest and in transit, and log masking. |
| `scientific-db-uspto-database` (#867) | @researcher | A data-gathering workflow for official USPTO patent and trademark records: PatentSearch, TSDR, file wrapper, assignments and PTAB data, with a… |

### Market & competitive research

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `competitive-landscape` (#287) | @founder | Analyzes competition with Porter's Five Forces, Blue Ocean Strategy, positioning maps, pricing matrices and sustainable-advantage checks. _(already in catalog)_ |
| ★ `market-sizing-analysis` (#288) | @founder | Calculates TAM, SAM and SOM with top-down, bottom-up and value-theory methods. _(already in catalog)_ |
| `business-name-fit` (#497) | @founder | Tests a culturally rooted company, brand or product name against pronunciation, unintended meaning, spelling, WIPO distinctiveness, sound, tone and… |
| `intl-expansion` (#352) | @founder | Scores new markets, selects an entry mode, plans localization and sequences regional go-to-market and operations. |
| `meeting-analyzer` (#559) | @founder | Turns meeting transcripts into an evidence-backed report on speaking share, filler words, hedging, question quality, facilitation and energy, with… |
| `prediction-market-oracle-research` (#826) | @researcher | Source-grounded method for evaluating prediction markets as a data source or oracle signal for products, agents and dashboards, recording… |
| `research` (#977) | @researcher | Delegates reading legwork to a background agent that investigates a question against primary sources such as official docs, source code and specs,… |
| `research-ops` (#857) | @researcher | An operator wrapper for current-state research that classifies the ask, picks the lightest evidence path and reports sourced fact, user-provided… |

### Operations & supply chain

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `ma-playbook` (#353) | @founder | Frames both sides of M&A: strategic rationale, diligence, valuation, negotiation readiness and a 100-day integration plan. |
| `negotiation` (#46) | @founder | Applies Chris Voss's tactical empathy method: accusation audits, mirroring, labeling, calibrated questions, "That's right", Ackerman bargaining and… |

### Scientific & technical research

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `scientific-thinking-literature-review` (#869) | @researcher | A systematic, scoping and narrative literature-review workflow: frame the question, plan a reproducible search, log sources, deduplicate, screen,… |
| `scientific-db-openalex-database` (#865) | @researcher | OpenAlex REST workflows for cross-disciplinary literature search, DOI/PMID/ID resolution, open-access links and citation counts, with a Python search… |
| `scientific-db-pubmed-database` (#866) | @researcher | PubMed and NCBI E-utilities workflows for biomedical literature: MeSH query construction, field tags, PMID lookup and repeatable search logging. |
| `scientific-thinking-scholar-evaluation` (#870) | @researcher | A repeatable nine-dimension rubric for judging papers, proposals, reviews and methods sections, scoring evidence quality and citation support from 1… |

## Product, UX & Design

**46 skills.**

### Product discovery & requirements

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `inspired-product` (#36) | @product-manager | Describes empowered product teams with dual-track discovery and delivery: the four risks, opportunity assessment, vision and strategy, outcome-based… |
| ★ `intent-driven-development` (#744) | @product-manager | Turns ambiguous or high-impact changes into observable acceptance criteria: Quick Capture or Full Acceptance Brief, risk review, blocking decisions,… |
| `product-capability` (#829) | @product-manager | Turns PRD intent, roadmap asks or product discussions into an implementation-ready capability contract that exposes constraints, invariants,… |
| `product-lens` (#830) | @founder | Four product diagnostics: a YC-style product brief with a go/no-go recommendation, a founder review of product-market-fit signals, a timed… |

### UX research & accessibility

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `continuous-discovery` (#8) | @user-researcher | Sets up a weekly customer habit: an Opportunity Solution Tree, story-based interview snapshots, assumption mapping and structured comparison of… |
| ★ `accessibility-compliance` (#296) | @ux-researcher | Implements WCAG 2.2 AA and AAA: semantic HTML, ARIA patterns, keyboard navigation, focus trapping, live regions, mobile screen readers and user… |
| ★ `wcag-audit-patterns` (#121) | @ux-researcher | WCAG 2.2 audit method: conformance levels, POUR principles, violations grouped by impact, and remediation do's and don'ts such as keeping focus… _(already in catalog)_ |
| `click-path-audit` (#637) | @qa-engineer | Traces each user-facing control through its ordered state changes to find bugs where handlers cancel each other out, reset shared state, race or… |
| `frontend-a11y` (#713) | @ux-researcher | Accessibility patterns for React and Next.js: form labels, ARIA usage, semantic HTML, keyboard navigation, focus management, reduced motion and an… |
| `improve-app` (#30) | @product-designer | A nine-phase journey to fix a shipped app that feels rough: re-anchor on the job users hired it for, remove friction, design out errors, fix the… |
| `lean-ux` (#41) | @product-designer | Replaces heavy UX deliverables with declared assumptions, testable hypotheses, the lowest-fidelity experiment that answers the question,… |
| `screen-reader-testing` (#120) | @ux-researcher | Practical screen-reader testing across VoiceOver, NVDA, JAWS, TalkBack and Narrator, with minimum and comprehensive coverage matrices, browse versus… _(already in catalog)_ |
| `to-questionnaire` (#1003) | @user-researcher | Turns a question the user cannot answer alone into a Markdown questionnaire for one knowledgeable recipient to fill in async or during a meeting. |
| `ux-heuristics` (#64) | @ux-researcher | Audits interfaces with Krug's laws, the Trunk Test, Nielsen's ten heuristics, a 0-4 severity scale, heuristic-conflict rules, dark-pattern… |

### UI, visual & motion design

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `design-system` (#680) | @product-designer | Generates a design system from code or audits one: token extraction into JSON and CSS variables, a 10-dimension visual score, an HTML preview and… |
| ★ `visual-design-foundations` (#303) | @product-designer | Defines typography scales, 8-point spacing, semantic color tokens, contrast ratios and icon sizing with Tailwind examples. |
| ★ `interaction-design` (#298) | @product-designer | Designs microinteractions, loading states, transitions, gestures, toasts and scroll effects with timing scales and reduced-motion support. |
| ★ `motion-foundations` (#792) | @developer | Defines the shared motion token set, spring presets, reduced-motion and low-end-device gates, and SSR-safe initial states for React and Next.js using… |
| ★ `refactoring-ui` (#52) | @product-designer | Fixes visual hierarchy with systems instead of taste: grayscale first, constrained spacing and type scales, systematic palettes, shadow/elevation… |
| `design-everyday-things` (#17) | @product-designer | Applies Don Norman's interaction principles: the two gulfs, affordances, signifiers, mappings, constraints, feedback, conceptual models, and the idea… |
| `design-sprint` (#18) | @product-designer | Runs a five-day sprint: map on Monday, sketch on Tuesday, decide on Wednesday, build a facade on Thursday, test with five target users on Friday,… |
| `design-system-patterns` (#297) | @product-designer | Builds design systems with primitive, semantic and component tokens, theming infrastructure, component APIs and a token pipeline. |
| `drive-motivation` (#20) | @product-designer | Uses Daniel Pink's Autonomy, Mastery and Purpose to design motivation in products and teams, and explains why if-then rewards tend to backfire on… |
| `frontend-ui-engineering` (#952) | @developer | Guides production UI work: component composition and state placement, design-system and spacing discipline, responsive breakpoints, keyboard and ARIA… |
| `image` (#90) | @product-designer | Chooses between AI generation, AI editing, design tools, screenshots and stock for marketing images, with dated model comparisons, platform… |
| `ios-hig-design` (#37) | @product-designer | Designs native iOS interfaces to Apple's Human Interface Guidelines: safe areas, 44pt touch targets, semantic colors and type, native navigation, SF… |
| `liquid-glass-design` (#773) | @product-designer | iOS 26 Liquid Glass implementation patterns for SwiftUI, UIKit and WidgetKit: glass effects and containers, morphing transitions, button styles,… |
| `make-interfaces-feel-better` (#779) | @product-designer | Concrete UI polish rules: concentric radii, optical alignment, borders versus layered shadows, text wrapping and tabular numerals, restrained motion,… |
| `motion-patterns` (#793) | @developer | Copy-paste patterns for common React and Next.js animations: `AnimatePresence` exits, staggered lists, modals with focus handling, toast stacks, page… |
| `pptx-visual-assets` (#248) | @product-designer | Selects and places licensed icons, images, SVGs, diagrams and infographics as supporting assets with alt text and explicit bboxes. |
| `responsive-design` (#302) | @product-designer | Implements mobile-first responsive layouts with container queries, fluid typography, CSS Grid, content breakpoints and responsive images. |
| `steve-jobs-design-review` (#57) | @product-designer | Runs a brutal product review from the customer experience backward: simplicity by subtraction, focus as saying no, design as how it works,… |
| `tailwind-design-system` (#197) | @product-designer | Builds Tailwind v4 design systems with CSS-first `@theme` tokens, OKLCH semantic colors, dark mode via `@custom-variant`, component variants and a… |
| `taste` (#895) | @product-designer | A creative-direction layer for music videos and short-form edits: a named-genre aesthetic vocabulary (angelcore / cloud-trance / hyperpop), a mood,… |
| `top-design` (#62) | @product-designer | Builds award-level web experiences with seven pillars: typography as architecture, intentional composition, choreographed custom-easing motion,… |
| `visual-edit-precision` (#285) | @product-designer | Makes minimal, targeted UI edits when the user supplies screenshots or element selections: identify, scope, preserve, target and verify. |
| `web-component-design` (#304) | @product-designer | Builds reusable React, Vue and Svelte components with compound patterns, render props, slots, CSS-in-JS choices and accessible component APIs. |
| `web-typography` (#65) | @product-designer | Chooses, pairs and implements web typefaces: reading mechanics, evaluation criteria, pairing strategy, the size/measure/line-height trio, hierarchy,… |

### Prototyping & design systems

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `prototype` (#976) | @product-designer | Builds throwaway code to answer one design question: either a single-file HTML demo for a state model or business logic, or a few radically different… |
| `pptx-deck-context` (#244) | @product-designer | Prepares a deck's narrative framework, source IDs and design lock before any slide is authored, with eight narrative frameworks and explicit… |
| `pptx-quality-gates` (#245) | @product-designer | Validates an editable PPTX against a coordinate contract: geometry, accessibility, native editability, source lineage and OOXML integrity, then… |
| `pptx-slide-specification` (#247) | @product-designer | Authors coordinate-explicit JSON slide specs with stable IDs, inch bboxes, native objects, alt text, source references and a layout policy. |

### Content & documentation design

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `doc-coauthoring` (#1017) | @technical-writer | Guides a user through a three-stage co-authoring workflow for documents and specs: gather context with clarifying questions, build each section… |
| `data-storytelling` (#146) | @data-analyst | Structures analytics presentations with setup-conflict-resolution, a six-step narrative arc, three pillars of data, narrative and visuals, and a list… |
| `i18n-sync` (#742) | @developer | Translates and synchronizes JSON locale files using caller context, project glossary and tone, preserving placeholders, plural syntax and unrelated… |
| `pr-screenshots` (#1024) | @qa-engineer | Captures before and after screenshots of the real product at every UI location a diff reaches, arranges them into Changed and Unchanged tables for a… |

## Security, Risk & Compliance

**12 skills.**

### Application security

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `security-and-hardening` (#960) | @security-engineer | Threat-model-first application hardening guidance that treats every external input as hostile and covers OWASP Top Ten 2025 controls: injection, XSS,… |
| `memory-forensics` (#270) | @security-engineer | Acquires RAM images and analyzes them with Volatility 3: process trees, network connections, injection detection, rootkit checks, YARA scanning,… |
| `quarkus-security` (#841) | @security-engineer | Quarkus security patterns for JWT and OIDC authentication, `@RolesAllowed` and `SecurityIdentity` authorization, Bean Validation, parameterized… |
| `security-bounty-hunter` (#872) | @security-engineer | A repository triage workflow for reportable, remotely reachable vulnerabilities: checks program scope and disclosure rules, filters out local-only or… |
| `springboot-security` (#884) | @security-engineer | Spring Security review patterns for JWT and OAuth2 authentication, method-level authorization, input validation, SQL-injection prevention, password… |
| `web-perimeter-owasp-2025-audit` (#920) | @security-engineer | Runs a passive, bounded audit of a web application's observable edge — response headers, CDN cache behaviour, exposed git and lockfile artifacts,… |

### Compliance, privacy & healthcare

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `healthcare-phi-compliance` (#732) | @security-engineer | PHI/PII compliance patterns: data classification, row-level security, tamper-proof audit trails, schema tagging and common leak vectors in logs, URLs… |
| `hipaa-compliance` (#735) | @security-engineer | A thin HIPAA entrypoint that applies US-specific decision gates — PHI status, covered entity or business associate, BAA requirements, minimum… |

### AI, trading & agent security

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `llm-trading-agent-security` (#775) | @security-engineer | Security controls for autonomous agents with wallet or transaction authority: prompt-injection sanitizing, spend limits enforced outside the model,… |
| `prediction-market-risk-review` (#827) | @security-engineer | Reviews prediction-market, basket and trading-agent workflows before they touch venue authentication, portfolio data, API keys or execution tools,… |

### Supply chain & infrastructure security

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `sast-configuration` (#274) | @security-engineer | Configures Semgrep, SonarQube and CodeQL in CI, with custom rules, quality gates, false-positive tuning and compliance scans. |
| `mcp-dependency-review` (#784) | @security-engineer | Statically reviews workspace MCP configuration for mutable package references — npm tags and ranges, Python selectors, Docker tags versus digests —… |

## Engineering, Communications Infrastructure

**7 skills.**

### Email & messaging operations

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `email-ops` (#699) | @product-manager | Operates real mailbox work: triage, drafting, replying, sending through the chosen mail surface and proving a message landed in Sent. |
| `counterparty-channel-discipline` (#663) | @security-engineer | Defines audience classification, mention gating, silent observation and draft-only approval for an agent in shared channels with external… |
| `email-template-builder` (#403) | @developer | Builds transactional email systems with React Email templates, provider adapters for Resend, Postmark, SendGrid and SES, i18n, dark mode, preview and… |
| `google-workspace-ops` (#727) | @product-manager | Operates Google Drive, Docs, Sheets and Slides as one workflow surface: find the right asset, inspect before editing, apply precise edits and surface… |
| `mailtrap-email-integration` (#778) | @developer | Integrates transactional email through Mailtrap's Email API: sandbox versus production endpoints, bearer-token auth, domain verification with SPF,… |

### Team communications

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `team-communications` (#563) | @product-manager | Drafts internal comms — 3P updates, newsletters, FAQs and general updates — from the matching reference template and verified inputs. |

### Notification routing

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `unified-notifications-ops` (#913) | @devops-engineer | Designs one notification lane across GitHub, Linear, hooks, desktop alerts and chat: inventory the sources, assign severity and owner, collapse… |

## Output Style

**4 skills.**

### Compressed output style

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `caveman` (#1056) | @technical-writer | A persistent response-voice mode: answer first, cut ceremony, keep every technical fact verbatim, use short words and one idea per sentence, and… |
| `caveman-help` (#1049) | @technical-writer | A one-shot quick-reference card listing the caveman modes, their triggers, the companion skill commands, deactivation phrases, language rule and… |
| `megacave` (#1041) | @technical-writer | Opt-in Classical Chinese voice that compresses replies in 文言 register while keeping code, commands, paths, API names, error strings, numbers and… |
| `ultracave` (#1042) | @technical-writer | Opt-in maximum-compression voice that reduces replies to fragments and one-word answers while keeping each technical fact once, with an explicit… |

---

## pstack supplement (backnotprop/pstack)

28 of the 63 pstack skills are adoptable. The repository is a mirror of `cursor/plugins/pstack` version 0.15.51, MIT, by Lauren Tan. Its strongest contribution is a compact verification and engineering-principle layer; its workflow and style skills mostly duplicate Vespyr core or depend on Cursor, Slack and other harness runtimes.

### Verification harnesses and evidence

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `create-verification-skill` (#1078) | @qa-engineer | Generates a project-local skill that launches an app, drives a real user path, captures evidence and cleans up, with a seeded feature map. |
| `maintain-verification-skill` (#1086) | @qa-engineer | Audits a verification skill's feature map against source and a live app pass, then ships at most one PR of proven corrections. |
| ★ `create-formal-verification-skill` (#1077) | @qa-engineer | Generates a project-local skill that model-checks or proves one high-value property, with a failing variant, coverage record and rerun command. |
| `maintain-formal-verification-skill` (#1085) | @qa-engineer | Re-syncs a formal model or proof with code changes, reruns it and separates verification drift from a real code bug. |
| ★ `benchmark-checklist` (#1073) | @performance-engineer | Vets a performance measurement before it is reported: limiter, tuning, physical limits, errors, repeatability, end-to-end relevance and whether the work actually ran. |
| ★ `why` (#1129) | @developer | Answers why code is shaped a way from commits and PR discussion, citing authors and marking inference. |

### Code review and repo hardening

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `correct` (#1076) | @developer | Turns recurring agent mistakes into repo structure: architecture first, then types, lints, tests, and docs last, with a rule-to-enforcement table. |
| ★ `no-comments` (#1088) | @code-reviewer | Spawns Comment Sicko to remove comments that restate code, then fixes accepted findings and offers structural encodings for claimed constraints. |
| ★ `no-prose` (#1089) | @technical-writer | Audits agent-facing prose, replaces enforceable rules with code or checks, and prunes the rest with a blinded ablation eval. |

### Multi-candidate synthesis

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `arena` (#1071) | @tech-lead | Runs several complete candidate artifacts against one rubric, cross-judges them, picks a base and grafts the strongest parts of the losers. |

### Intent and requirements

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `in-your-own-words` (#1081) | @product-manager | Restates the user's goal and problem in the agent's own words before work starts. |

### Naming and writing

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `technical-writing` (#1126) | @technical-writer | Sets a layered standard for docs, RFCs, READMEs, PR descriptions and commit messages: Diátaxis structure, Google developer style, STE instructions and Global English. |
| ★ `reframe` (#1118) | @product-manager | Teaches the expert vocabulary for a problem, borrows terms from adjacent fields and rewrites the user's description with them. |

### Engineering principles

| Skill | Steward | What it does |
| :--- | :--- | :--- |
| ★ `principle-prove-it-works` (#1109) | @qa-engineer | Verifies completion against the real artifact, not a proxy, self-report or a successful compile. |
| ★ `principle-fix-root-causes` (#1099) | @developer | Traces a symptom to the first wrong decision and fixes it there instead of guarding the surface. |
| ★ `principle-test-behavior-not-implementation` (#1114) | @qa-engineer | Judges each test by whether it catches a behavior break and survives an internal change. |
| ★ `principle-type-system-discipline` (#1115) | @developer | Makes illegal states unrepresentable through brands, boundary parsing, exhaustive variants and schema-derived types. |
| ★ `principle-boundary-discipline` (#1093) | @architect | Places validation and error handling at system boundaries and keeps internal code and business logic trusting typed, pure functions. |
| `principle-attack-the-premise` (#1092) | @architect | Tests the shared premise behind repeated failed fixes before writing another fix that assumes it. |
| `principle-build-the-lever` (#1094) | @developer | Requires a rerunnable tool, codemod, script or generator as the artifact of non-trivial work instead of hand edits. |
| `principle-encode-lessons-in-structure` (#1095) | @architect | Encodes a recurring correction as a lint, metadata flag, runtime check or script instead of another prose instruction. |
| `principle-explain-the-number` (#1098) | @performance-engineer | Vets a measured number against its limiter, tuning, physical bounds, noise floor and whether it measured the work claimed. |
| `principle-guard-the-context-window` (#1101) | @architect | Routes bulk output to subagents and keeps summaries in the main thread to protect reasoning quality. |
| `principle-make-operations-idempotent` (#1103) | @developer | Designs state-changing operations to converge to the same state through crashes, retries and partial runs. |
| `principle-minimize-reader-load` (#1105) | @code-reviewer | Reduces layers to trace and mutable state a reader must hold, collapsing pass-through wrappers and deriving instead of syncing. |
| `principle-model-the-domain` (#1106) | @architect | Replaces scattered conditionals with a state machine, typed model, registry or reducer that makes invalid states unrepresentable. |
| `principle-separate-before-serializing-shared-state` (#1111) | @architect | Gives concurrent actors separate files, keys or branches before resorting to locks or a single writer. |
| `principle-sequence-verifiable-units` (#1112) | @tech-lead | Breaks multi-step work into units that each end in a check and orders commits so the sequence proves itself. |

### pstack selection decisions

- **Intent check — ★ `in-your-own-words`.** It makes the agent state its interpretation before acting; DNA 4 remains the routing gate and `/grill-me` remains the full interview. Use it on ambiguous or high-impact asks, not trivial edits.
- **App verification harness — ★ `create-verification-skill`.** It generates launch, doctor, drive, evidence and cleanup for a real app; `maintain-verification-skill` is the upkeep pass. Neither duplicates `/test`, which runs a suite but does not drive the product.
- **Formal verification — ★ `create-formal-verification-skill`.** It generates a project-local model or proof harness; `maintain-formal-verification-skill` re-syncs it after code drift. Caveat: the companion `statechart` skill was rejected for 500 shipped scripts, so chart rendering must be handled separately.
- **Performance claims — ★ `benchmark-checklist`.** It vets a number before it is reported; `principle-explain-the-number` is the shorter rule to cite during the work.
- **Rationale — ★ `why`.** It reconstructs decisions from commits and PR discussion; `architecture-decision-records` #183 records new decisions but does not mine old ones.
- **Repo hardening — ★ `correct`.** It turns repeated agent mistakes into architecture, types, lints and tests. `no-comments` handles comment debt and `no-prose` handles agent-facing prose; they do not overlap.
- **Candidate synthesis — ★ `arena`.** It runs several complete artifacts, cross-judges them and grafts the best parts. Vespyr `/round-table` debates and `dev-team` analyzes, but neither produces one synthesized artifact.
- **Writing — ★ `technical-writing`.** It is the sentence-level standard for docs, RFCs, PR descriptions and commit messages; `reframe` is the separate naming and vocabulary method.
- **Principles — 15 kept, 9 rejected.** The kept set covers proof, root causes, test quality, types, boundaries, premise testing, levers, structural encoding, measurement, context, idempotency, reader load, domain modeling, shared-state separation and verifiable sequencing. The rejected ones duplicate Vespyr Simplicity/Goal-Driven guidelines, are one-line prompts, or conflict with the DNA 4 pause gate. `principle-never-block-on-the-human` is a control conflict, not a style choice.

---

## Similarity and selection decisions

These are the clusters where two or more adoptable skills cover the same or an adjacent job. The chosen entry is the recommended starting point; the others remain available for a narrower case or a different stack.

**Code review — ★ `code-review-excellence`.** Also kept: `code-review-and-quality`, `code-review`, `requesting-code-review`, `receiving-code-review`, `multi-reviewer-patterns`, `adversarial-reviewer`. The broadest review rubric with no runtime caveat; the others cover the requester, receiver, or multi-reviewer side rather than the review itself.

**Verification loop — ★ `verification-loop`.** Also kept: `verification-before-completion`, `production-audit`, `django-verification`, `laravel-verification`, `quarkus-verification`, `springboot-verification`. One generic build-to-diff gate; the framework loops are stack-specific variants and the other two cover evidence claims and ship readiness.

**Test-driven development — ★ `test-driven-development`.** Also kept: `verification-before-completion`, `ai-regression-testing`, `springboot-tdd`, `react-testing`, `python-testing-patterns`, `e2e-testing-patterns`. The general RED-GREEN-REFACTOR discipline; the others add a language, a browser layer, or a regression path.

**Architecture — ★ `clean-architecture`.** Also kept: `architecture-patterns`, `hexagonal-architecture`, `domain-driven-design`, `system-design`, `ddia-systems`, `microservices-patterns`, `saga-orchestration`. The clearest layering method; the distributed-systems entries answer a different question and can be paired with it.

**Decisions and docs — ★ `architecture-decision-records`.** Also kept: `documentation-and-adrs`, `perfect-docs`, `living-docs-governance`, `module-governance`, `doc-coauthoring`. The dedicated ADR lifecycle; the others govern docs as a whole or write specific artifacts.

**Python engineering — ★ `python-code-style`.** Also kept: `python-design-patterns`, `python-type-safety`, `python-testing-patterns`, `python-error-handling`, `python-resilience`, `python-resource-management`, `python-packaging`, `python-project-structure`, `python-anti-patterns`, `python-background-jobs`, `python-configuration`, `python-performance-optimization`, `async-python-patterns`. The baseline style guide; the others are focused references for one concern each.

**Java and Spring — ★ `java-coding-standards`.** Also kept: `springboot-patterns`, `springboot-security`, `springboot-tdd`, `springboot-verification`, `jpa-patterns`, `mybatis-patterns`, `quarkus-security`, `quarkus-verification`, `tinystruct-patterns`. Language-wide conventions first; the Spring, Quarkus and persistence entries are framework-specific additions.

**React and Next.js — ★ `react-patterns`.** Also kept: `nextjs-app-router-patterns`, `nextjs-turbopack`, `react-state-management`, `react-modernization`, `react-native-architecture`, `react-native-design`, `react-testing`. One general React composition and hooks guide; Next.js, React Native and testing are separate surfaces.

**Vue and Nuxt — ★ `vue-patterns`.** Also kept: `nuxt4-patterns`, `vite-patterns`. Vue 3 as the primary guide; Nuxt and Vite are framework and tooling layers.

**Relational data — ★ `postgresql-table-design`.** Also kept: `sql-optimization-patterns`, `database-migration`, `postgres-patterns`, `mysql-patterns`, `jpa-patterns`, `mybatis-patterns`, `prisma-patterns`. Schema design first; query tuning and migrations are separate steps, and the ORM entries are client-specific.

**Caching and Redis — ★ `redis-patterns`.** Also kept: `content-hash-cache-pattern`. The full Redis surface, from data structures to locks and rate limits; the other is a narrower cache-key pattern.

**SEO — ★ `seo-audit`.** Also kept: `ai-seo`, `programmatic-seo`, `schema`, `site-architecture`, `blog-writing-guide`. The technical audit baseline; the others cover AI search, generated pages, structured data, or writing.

**Market research — ★ `market-research`.** Also kept: `research`, `research-ops`, `competitive-landscape`, `market-sizing-analysis`, `customer-research`. The sourced research method; the others are a router, a sizing model, or a specific research input.

**Competitive analysis — ★ `competitive-landscape`.** Also kept: `competitor-profiling`, `competitors`, `competitive-intel`, `competitive-platform-analysis`, `competitive-report-structure`. The strategy-level landscape method; the marketing entries profile individual competitors and the others format or benchmark the result.

**Marketing copy — ★ `copywriting`.** Also kept: `copy-editing`, `article-writing`, `content-strategy`, `brand-voice`, `storybrand-messaging`. The page and campaign copy baseline; editing, articles, strategy and voice are different jobs.

**Brand positioning — ★ `obviously-awesome`.** Also kept: `brand-discovery`, `brand-guidelines`, `made-to-stick`, `hundred-million-offers`. The clearest positioning method; the others discover, document, or express the brand.

**Pricing — ★ `pricing`.** Also kept: `monetizing-innovation`, `hundred-million-offers`, `startup-metrics-framework`. The direct pricing model; the others cover innovation monetization or broader offer design.

**Investor materials — ★ `investor-materials`.** Also kept: `board-deck-builder`, `investor-outreach`, `startup-financial-modeling`. The cross-asset consistency guard; the others build the model, the board deck, or the outreach.

**Design systems — ★ `design-system`.** Also kept: `design-system-patterns`, `tailwind-design-system`, `web-component-design`, `visual-design-foundations`. The system-level guide; the others are a pattern library, a framework implementation, or a visual foundation.

**Accessibility — ★ `accessibility-compliance`.** Also kept: `wcag-audit-patterns`, `screen-reader-testing`, `frontend-a11y`. Implementation guidance first; the audit and screen-reader entries test it, and the React entry is stack-specific.

**Motion — ★ `motion-foundations`.** Also kept: `motion-patterns`, `interaction-design`, `liquid-glass-design`. Tokens and reduced-motion rules first; the others add component recipes or a platform material.

**Agent harness — ★ `agent-harness-construction`.** Also kept: `agent-sort`, `agent-introspection-debugging`, `dynamic-workflow-mode`, `team-agent-orchestration`, `ralphinho-rfc-pipeline`. The construction guide; the others sort, debug, schedule, or coordinate agents.

**Context and memory — ★ `context-budget`.** Also kept: `context-and-decisions`, `context-engineering`, `strategic-compact`, `token-budget-advisor`, `iterative-retrieval`. The measurement and budget baseline; the others decide when to compact or negotiate depth.

**RAG and retrieval — ★ `rag-implementation`.** Also kept: `embedding-strategies`, `hybrid-search-implementation`, `vector-index-tuning`, `langchain-architecture`. The end-to-end RAG path; the others tune one layer of it.

**ML lifecycle — ★ `ml-pipeline-workflow`.** Also kept: `ml-adoption-playbook`, `mle-workflow`, `checkpoint-promotion`, `dataset-curation`, `eval-harness-first`. The pipeline maturity model; the others cover adoption, production contracts, or one stage.

**Fine-tuning — ★ `finetuning-method-selection`.** Also kept: `lora-qlora-recipes`, `grpo-rlvr-training`, `preference-optimization`, `quantized-export`, `vision-sft`. The method-selection decision first; each other entry implements one method.

**Prompt engineering — ★ `prompt-optimizer`.** Also kept: `prompt-caching-strategy`, `cost-aware-llm-pipeline`. The prompt rewrite loop; the others optimize cache layout or model cost.

**Application security — ★ `security-and-hardening`.** Also kept: `web-perimeter-owasp-2025-audit`, `security-bounty-hunter`, `agent-security-hardening`, `llm-trading-agent-security`. The implementation-time secure-coding baseline; the others are an edge audit, a bounty workflow, or an agent-specific threat model.

**Cloud networking — ★ `network-config-validation`.** Also kept: `homelab-network-readiness`, `hybrid-cloud-networking`, `service-mesh-observability`, `network-interface-health`, `network-bgp-diagnostics`. The pre-deployment config gate; the others cover homelab planning, cloud topology, mesh telemetry, or device-level diagnosis.

**Observability — ★ `slo-implementation`.** Also kept: `observability-and-instrumentation`, `grafana-dashboards`, `prometheus-configuration`, `distributed-tracing`. The SLO and alerting frame; the others implement the instrumentation and dashboards.

**CI/CD — ★ `deployment-patterns`.** Also kept: `ci-cd-and-automation`, `github-actions-templates`, `gitlab-ci-patterns`, `gitops-workflow`, `deployment-pipeline-design`. The deployment and release-strategy baseline; the others are platform-specific pipeline templates.

**IaC — ★ `terraform-module-library`.** Also kept: `terraform-patterns`. Reusable module structure first; the other covers state, plan and drift operations.

**Company strategy — ★ `good-strategy-bad-strategy`.** Also kept: `lean-startup`, `blue-ocean-strategy`, `crossing-the-chasm`, `traction-eos`, `company-os`, `high-output-management`. The strategy-quality kernel; the others are stage, market, operating-system, or management lenses.

**Product discovery — ★ `inspired-product`.** Also kept: `continuous-discovery`, `lean-ux`, `product-capability`, `product-lens`. The discovery and product-organization baseline; the others add a weekly cadence, a design method, or a handoff artifact.

**Article writing — ★ `article-writing`.** Also kept: `writing-shape`, `writing-beats`, `writing-fragments`, `blog-writing-guide`. The complete article workflow; the others are structural or stylistic components.

**Design principles — ★ `refactoring-ui`.** Also kept: `design-everyday-things`, `top-design`, `visual-design-foundations`, `steve-jobs-design-review`. The most actionable visual-design rules; the others are theory, taste, or critique.

**Email and messaging — ★ `email-ops`.** Also kept: `mailtrap-email-integration`, `email-template-builder`, `counterparty-channel-discipline`, `unified-notifications-ops`. The mailbox-operations skill; the others handle transactional sending, templates, counterparty etiquette, or notification routing.

**Output style — ★ `caveman`.** Also kept: `caveman-help`, `megacave`, `ultracave`. The catalogued opt-in terse style; the others are variants or help for it.

---

## What was excluded

The 560 rejected skills were not silently dropped. The main reasons, counted from their audit entries:

| Reason | Count |
| :--- | ---: |
| Hard gate error (scripts, binaries, line limit, capability key) | 327 |
| Duplicate or name overlap | 120 |
| Other / mixed policy reason | 99 |
| Unshipped MCP server or external runtime | 39 |
| Safety or control violation | 8 |
| Scaffold or vendor glue | 2 |

The full per-skill reasons remain in `external-skills-deep-audit.md`.

## Open decisions

1. **Registry mapping.** This catalog assigns one category and one subcategory per skill; the registry schema currently has no category field. Add `category` and `subcategory`, or keep the category only in this document?
2. **Start-here markers.** The ★ choice is a recommendation, not an exclusion. Keep the alternates visible in the picker, or hide everything except the ★ entry per subcategory?
3. **Already-in-catalog entries.** The 13 `ALREADY_IN_CATALOG` skills are listed in their categories. Merge their descriptions into this catalog, or leave the existing registry text as the source of truth?
