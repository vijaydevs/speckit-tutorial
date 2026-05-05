# SpecKit Learning Lessons

> A guided walkthrough of GitHub's SpecKit (Spec-Driven Development toolkit), built around the Task Manager web app at `/Users/vijaylama/Documents/SpecKitTutorial`.
>
> **Goal:** understand each phase deeply enough to apply it at a large company.

---

## 📚 Lesson 1 — What is SpecKit, really?

Before commands and files, the **mental model**:

### Traditional AI coding (what most people do)
```
You → "Build me a task manager" → AI writes code → You hope it's right
```

**Problems:**
- AI guesses requirements
- Different prompts produce different code
- No paper trail
- Code review is the *only* gate

### SpecKit's Spec-Driven Development
```
You → Constitution (rules)
    → Spec (what + why, in user terms)
    → Plan (architecture, in technical terms)
    → Tasks (atomic work units)
    → AI implements ONE task at a time, against the spec
```

**Why this matters at a big company:** every line of code is **traceable** back to a written acceptance criterion that was reviewed *before* code existed. AI can't "go rogue" because each task has explicit constraints.

### The four artifacts form a chain

```
Constitution ──> Spec ──> Plan ──> Tasks ──> Code
   (rules)    (what)  (how)   (steps)   (output)
```

**Direction of truth:** flows downward. If code conflicts with a spec → fix the code. If a spec conflicts with the constitution → fix the spec.

---

## 📚 Lesson 2 — Phase 0: Why `uv`?

### What we installed
- **`uv`** — a modern Python package manager (think: npm but for Python). Installed via Homebrew.
- **`specify`** — the SpecKit CLI. It's a Python program, but `uv tool install` ran it in an isolated environment so it doesn't pollute your system Python.

### Why `uv tool install` instead of `pip install`?
At a company you don't want every project's tooling fighting for the same global Python. `uv` gives each tool its own private sandbox. Think of it as `npx` for Python.

### The key command
```bash
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
```
"Install the `specify` CLI from GitHub, isolated, available globally."

### Verify install
```bash
which uv          # /usr/local/bin/uv
which specify     # /Users/vijaylama/.local/bin/specify
specify --help    # shows the SpecKit command list
specify check     # checks for AI agents (Claude Code, Copilot, etc.)
```

---

## 📚 Lesson 3 — Phase 1: What `specify init` actually did

### The init command
```bash
specify init . --integration claude --force
```

- `.` → initialize in the current directory
- `--integration claude` → wire up Claude Code as the AI agent
- `--force` → skip the "directory not empty" prompt

### Files/directories created

| Folder | Purpose |
|---|---|
| `.specify/memory/` | Constitution lives here (the "rules") |
| `.specify/specs/` | Feature specs (one file per feature) |
| `.specify/plans/` | Architecture plans |
| `.specify/tasks/` | Atomic implementation tasks |
| `.specify/templates/` | Blueprint files SpecKit fills in for you |
| `.claude/skills/` | The `/speckit-*` slash commands (one folder = one command) |

### Key insight: SpecKit isn't magic

It's **structured Markdown templates + slash commands**. Each `/speckit-*` command is just a `SKILL.md` file in `.claude/skills/` containing prompt instructions for the AI.

When you type `/speckit-specify "Create task feature"`, Claude reads `SKILL.md` and follows its instructions to produce a spec file using the spec template.

**There's no "magic AI." It's templates + careful prompts.**

---

## 📚 Lesson 4 — The Constitution (your project's law)

### What it is
The constitution defines **non-negotiable rules** every AI agent must follow. Lives at `.specify/memory/constitution.md`.

### How to write good rules

Each rule must be a guard rail the AI cannot cross. Be specific:

| ❌ Vague | ✅ Specific |
|---|---|
| "use simple tech" | "Node.js built-in `http` module ONLY. No Express, Fastify, etc." |
| "validate inputs" | "Title MUST be non-empty after trim, max 200 chars" |
| "secure APIs" | "ALL endpoints MUST return `{ success, data, error }`. Server MUST bind to 127.0.0.1 only." |

### Example from our project
```markdown
### II. API Contract (NON-NEGOTIABLE)
- ALL API endpoints MUST return JSON with this exact shape:
  `{ "success": boolean, "data": any, "error": string | null }`
- API routes: GET /api/tasks, POST /api/tasks, PUT /api/tasks/:id, DELETE /api/tasks/:id
- Task IDs MUST be generated using `crypto.randomUUID()` (Node.js built-in)
```

**Notice:** every API call we wrote later returns *exactly* this shape. That's not a coincidence — Claude was reading this constitution while generating the code.

### 🏢 Enterprise translation
Replace these toy rules with real ones from your company:
```
- All HTTP services MUST emit OpenTelemetry traces
- All database access MUST go through the approved DataAccess library v3+
- No new npm packages without filing a SecReview ticket
- All PII fields MUST be tagged @sensitive in the schema
- API breaking changes require a new /v2 prefix
```

That's the enterprise unlock — every AI agent in your repo follows your security/compliance rules **automatically**.

---

## 📚 Lesson 5 — Specs: writing what the user wants

### The structure has three parts

#### 1. User Stories — written in **user language**, not technical

```markdown
As a user, I want to type a task title and optionally a description,
then submit the form, so that a new task is added to my list.
```

No "API," no "database." Just human intent.

#### 2. Given/When/Then acceptance scenarios — testable

```markdown
1. **Given** the page is loaded and the form is visible,
   **When** I enter a title and click "Add Task",
   **Then** the new task appears at the top of the task list immediately.
```

Each scenario becomes a manual test or automated test case.

#### 3. Priorities (P1/P2/P3) — force you to identify the MVP

P1 alone should be a viable product. P2/P3 are enhancements.

### Why this matters

A vague PR ticket like *"Add task creation"* lets the AI invent details (auto-save? spinner? sort by date?).

A spec with 3 Given/When/Then scenarios gives the AI **exactly** the behavior to implement — and gives you the test cases to verify it.

### How `/speckit-specify` works interactively
```
/speckit-specify "Users can create a task with a title and description"
```
Claude reads `.claude/skills/speckit-specify/SKILL.md`, follows the template at `.specify/templates/spec-template.md`, may ask clarifying questions, and writes the spec file.

### Optional helpers

| Command | When to use |
|---|---|
| `/speckit-clarify` | After writing a spec — sharpen ambiguous parts before planning |
| `/speckit-checklist` | Validates spec completeness before implementation |
| `/speckit-analyze` | Cross-checks specs/plan/tasks for consistency |

---

## 📚 Lesson 6 — The Plan: from "what" to "how"

### The plan's job
- Translate user intent → technical decisions
- Verify the constitution is respected
- Document the API contract **before** code is written
- Map each spec to the code that will fulfill it

### Traceability is the killer feature

```markdown
| Method   | Route               | Spec      |
|----------|---------------------|-----------|
| GET      | /api/tasks          | SPEC-002  |
| POST     | /api/tasks          | SPEC-001  |
| PUT      | /api/tasks/:id      | SPEC-003  |
| DELETE   | /api/tasks/:id      | SPEC-004  |
```

If a future developer asks *"Why does PUT /api/tasks/:id exist?"* — the answer is a clickable link to SPEC-003.

### Why this is genius for big companies
Plans become **Architecture Review Board (ARB) artifacts**. Reviewers can argue about the design *before* anyone writes code. Cheap to change a markdown file. Expensive to change deployed code.

### Run with
```
/speckit-plan
```
Reads all specs, generates `PLAN-XXX.md` respecting the constitution.

---

## 📚 Lesson 7 — Tasks: bite-sized work for AI

### Anatomy of a task

```markdown
- [ ] T008 [US2] Implement `GET /api/tasks` route in `server.js`:
  - Call `readTasks()`
  - Sort by `createdAt` descending
  - Respond with `{ success: true, data: tasks, error: null }`
```

**Why this is small enough for an AI:**
- WHICH file to edit (`server.js`)
- WHAT function/route to add (`GET /api/tasks`)
- The exact response shape (the constitution rule)
- Which spec it belongs to (`[US2]` = User Story 2 from SPEC-002)

### When you run `/speckit-implement T008`, the AI has everything:
- The constitution (rules)
- The spec (user requirements)
- The plan (architecture)
- The task (this exact step)

It can't get confused. It can't invent. It's been completely scoped.

### The `[P]` parallel marker
Tasks tagged `[P]` touch *different files* with *no shared dependencies*. Multiple AI agents (or developers) can work on them simultaneously.

### Enterprise integration: `/speckit-taskstoissues`
Built-in skill that converts `.specify/tasks/*.md` → GitHub Issues. That's the enterprise integration point: tasks become tickets in your team's tracker automatically.

### Run with
```
/speckit-tasks
```
Reads specs + plan, generates atomic sequenced tasks.

---

## 📚 Lesson 8 — Implementation: how the chain pays off

### The traceability test

Pick any line of code in `server.js` and trace it back:

| Code line | Where it came from |
|---|---|
| `tasks.sort((a, b) => new Date(b.createdAt) - ...)` | SPEC-002 FR-002: "sorted by createdAt descending" |
| `{ success: true, data: tasks, error: null }` | Constitution Principle II (API contract) |
| `if (!title) return ... 'Title is required'` | SPEC-001 FR-002 + Constitution Principle IV |
| `if (title.length > 200)` | Constitution: "max 200 characters" |
| `if (description.length > 1000)` | Constitution: "max 1000 characters" |

**Every single line traces back to a written rule or requirement.**

No "the AI just decided." No magic. Pure determinism through specification.

This is the difference between AI **assistance** and AI **engineering**.

### Run with
```
/speckit-implement T008
```
(Implements one task at a time. Verify before moving to the next.)

### What to do when the AI misses a criterion
1. `/speckit-clarify SPEC-XXX` — sharpen the spec
2. `/speckit-implement TASK-XXX` — re-run with the improved spec

**Do NOT edit code directly** — that breaks the spec→code chain. Update the spec first.

---

## 📚 Lesson 9 — The mental model (memorize this)

```
┌─────────────────────────────────────────────────────────┐
│                    YOU                                   │
│                     │                                    │
│                     ▼                                    │
│        ┌─────────────────────────┐                      │
│        │   /speckit-specify       │   "what users want" │
│        └─────────────────────────┘                      │
│                     │                                    │
│                     ▼                                    │
│        ┌─────────────────────────┐                      │
│        │   /speckit-plan          │   "how to build it" │
│        └─────────────────────────┘                      │
│                     │                                    │
│                     ▼                                    │
│        ┌─────────────────────────┐                      │
│        │   /speckit-tasks         │   "step by step"    │
│        └─────────────────────────┘                      │
│                     │                                    │
│                     ▼                                    │
│        ┌─────────────────────────┐                      │
│        │   /speckit-implement     │   AI writes code    │
│        └─────────────────────────┘                      │
│                     │                                    │
│                     ▼                                    │
│              Working software                            │
│                                                          │
│   ALL constrained by .specify/memory/constitution.md     │
└─────────────────────────────────────────────────────────┘
```

---

## 📚 Lesson 10 — Command Cheat Sheet

### Setup (one-time per machine)
| Command | What it does |
|---|---|
| `brew install uv` | Install uv (Python tool runner) |
| `uv tool install specify-cli --from git+https://github.com/github/spec-kit.git` | Install SpecKit CLI |
| `specify check` | Verify AI agent prerequisites |

### Project setup (one-time per project)
| Command | What it does |
|---|---|
| `specify init <name> --integration claude` | Scaffold a new project |
| `specify init . --integration claude --force` | Scaffold in current directory |

### Daily workflow (slash commands inside Claude Code)
| Command | When to use |
|---|---|
| `/speckit-constitution` | Edit/query the constitution |
| `/speckit-specify "<feature description>"` | Write a new spec |
| `/speckit-clarify` | Refine an ambiguous spec |
| `/speckit-plan` | Generate technical plan from specs |
| `/speckit-checklist` | Validate spec completeness (optional) |
| `/speckit-tasks` | Break plan into atomic tasks |
| `/speckit-analyze` | Cross-check artifacts for consistency (optional) |
| `/speckit-implement` | AI writes code, one task at a time |
| `/speckit-taskstoissues` | Convert tasks to GitHub Issues (enterprise) |

---

## 🏋️ Practice Exercises

### Exercise 1 — Add a feature using the real workflow

Add a "search tasks" feature using slash commands:

```
1. /speckit-specify "Users can filter the task list by typing in a search box.
                     The list narrows in real time as they type."

2. Read the generated SPEC-005-search-tasks.md → does it match what you wanted?

3. /speckit-clarify   → answer SpecKit's questions to sharpen the spec
4. /speckit-plan      → updates the plan with the new endpoint/UI
5. /speckit-tasks     → generates atomic tasks
6. /speckit-implement → AI writes the code, one task at a time
```

### Exercise 2 — Modify the constitution and watch the effect

Add this rule to `.specify/memory/constitution.md`:
> "All API responses MUST include a `timestamp` field with the server's ISO time."

Then ask Claude: *"The constitution changed. Update server.js to comply."*

Watch how the AI re-reads the constitution and modifies the existing handlers.

### Exercise 3 — Break the constitution intentionally

Try asking: *"Refactor server.js to use Express."*

Claude should refuse (or push back) because the constitution explicitly forbids Express. **That's the safety net working.**

---

## 🏢 Applying SpecKit at a Large Company

### Mapping to enterprise workflows

| Tutorial concept | Enterprise equivalent |
|---|---|
| `constitution.md` (no Express, no DB) | Engineering Standards: security policy, approved libraries, API versioning |
| 4 specs | Hundreds of specs organized by team in `.specify/specs/auth/`, `.specify/specs/billing/`, etc. |
| Manual spec review | CODEOWNERS enforces only the owning team can approve their specs |
| Manual task tracking | `/speckit-taskstoissues` auto-creates GitHub Issues / Jira tickets |
| Human verification | Acceptance criteria auto-generate test cases |
| `CLAUDE.md` | Onboarding doc for both new engineers AND AI agents |

### The core enterprise value
When a new AI agent (or human) is onboarded to a 100k-line codebase:
1. It reads `constitution.md` first → immediately knows what it must NOT do
2. The spec→plan→task chain explains *why* the code is the way it is
3. Every change has a paper trail back to a reviewed acceptance criterion

### Adoption strategy (brownfield)
1. Start with **constitution only** for an existing service. No code changes.
2. Add specs **only for new features**. Don't backfill old code.
3. Once teams are comfortable, add `/speckit-taskstoissues` to your CI.
4. Eventually, retroactive specs document old features as they're touched.

---

## 📁 Project Reference

```
/Users/vijaylama/Documents/SpecKitTutorial/
├── .specify/
│   ├── memory/constitution.md            ← Project rules
│   ├── specs/                            ← User-facing requirements
│   │   ├── SPEC-001-create-task.md
│   │   ├── SPEC-002-view-tasks.md
│   │   ├── SPEC-003-complete-task.md
│   │   └── SPEC-004-delete-task.md
│   ├── plans/                            ← Technical architecture
│   │   └── PLAN-001-task-manager-architecture.md
│   ├── tasks/                            ← Atomic work items
│   │   └── TASKS-001-task-manager.md
│   └── templates/                        ← Blueprints SpecKit uses
├── .claude/skills/                       ← The /speckit-* slash commands
├── lessons/
│   └── SpecKit-Lessons.md                ← This file
├── data/tasks.json                       ← Persistence
├── server.js                             ← Backend (Node.js http)
├── index.html                            ← UI markup
├── styles.css                            ← UI styles
├── app.js                                ← Frontend JS
└── CLAUDE.md                             ← AI agent context
```

---

## 🔗 Useful Links

- **GitHub repo:** https://github.com/github/spec-kit
- **Official docs:** https://github.github.com/spec-kit/
- **Quick start:** https://github.github.com/spec-kit/quickstart.html
- **Microsoft training (enterprise):** https://learn.microsoft.com/en-us/training/modules/spec-driven-development-github-spec-kit-enterprise-developers/
- **Azure compliance templates:** https://github.com/Azure-Samples/azure-speckit-constitution

---

*Lessons authored: 2026-05-04. Project: Task Manager Web App tutorial.*
