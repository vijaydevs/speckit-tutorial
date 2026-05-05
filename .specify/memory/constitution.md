# TaskManager Constitution

## Core Principles

### I. Technology Constraints (NON-NEGOTIABLE)
- Frontend: vanilla HTML, CSS, and JavaScript ONLY. No frameworks (React, Vue, Angular, etc.).
- Backend: Node.js built-in `http` module ONLY. No Express, Fastify, or other libraries.
- Persistence: a single `data/tasks.json` file ONLY. No databases, no ORM, no localStorage.
- No npm packages may be added to this project. Zero external dependencies.

### II. API Contract (NON-NEGOTIABLE)
- ALL API endpoints MUST return JSON with this exact shape: `{ "success": boolean, "data": any, "error": string | null }`
- API routes: GET /api/tasks, POST /api/tasks, PUT /api/tasks/:id, DELETE /api/tasks/:id
- Task IDs MUST be generated using `crypto.randomUUID()` (Node.js built-in, no library needed)

### III. Code Quality
- ES6+ syntax required: const/let (never var), arrow functions, async/await, template literals
- Functions MUST be no longer than 30 lines
- No inline styles in HTML — all styling goes in styles.css
- No global variables except a single `const API_BASE = '/api'` in app.js

### IV. Security
- Input validation REQUIRED on ALL API endpoints before any file I/O operation
- Task title: required, non-empty after trim, max 200 characters
- Task description: optional, max 1000 characters
- The server MUST bind only to `localhost` (127.0.0.1), never 0.0.0.0

### V. Development Process
- Every feature MUST have a written specification in `.specify/specs/` BEFORE any code is written
- No implementation work begins without a completed plan (`.specify/plans/`) and task list (`.specify/tasks/`)
- Each task MUST be verified against its spec's acceptance criteria before the next task begins
- Specs are the source of truth — if code conflicts with a spec, fix the code, not the spec

## Project Structure
```
/
  index.html          — Main UI (single page)
  styles.css          — All styles
  app.js              — Frontend JavaScript
  server.js           — Node.js HTTP server (entry point: `node server.js`)
  data/
    tasks.json        — Persistence layer (array of task objects)
  .specify/           — All SDD artifacts (specs, plans, tasks, constitution)
```

## Data Model
```json
{
  "id": "uuid-v4 string",
  "title": "string, required, max 200 chars",
  "description": "string, optional, max 1000 chars",
  "completed": false,
  "createdAt": "ISO-8601 timestamp string"
}
```

## Governance
- This constitution supersedes all other preferences, suggestions, or conventions
- An AI agent that violates the constitution MUST stop and ask for clarification
- Constitution amendments require updating this file AND documenting the reason

**Version**: 1.0.0 | **Ratified**: 2026-05-04 | **Last Amended**: 2026-05-04
