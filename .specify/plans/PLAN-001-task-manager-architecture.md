# Implementation Plan: Task Manager

**Branch**: `main` | **Date**: 2026-05-04  
**Specs**: SPEC-001-create-task, SPEC-002-view-tasks, SPEC-003-complete-task, SPEC-004-delete-task

## Summary

Build a single-page Task Manager web application where users can create, view, complete, and delete tasks. The frontend is a single HTML page using vanilla JS + Fetch API. The backend is a Node.js HTTP server using only the built-in `http`, `fs`, and `crypto` modules. All data is persisted to `data/tasks.json`.

## Technical Context

**Language/Version**: JavaScript (ES6+), Node.js (built-in http module)  
**Primary Dependencies**: NONE — zero npm packages, only Node.js built-ins  
**Storage**: `data/tasks.json` (flat file, array of task objects)  
**Testing**: Manual verification against spec acceptance criteria  
**Target Platform**: Desktop browser (localhost:3000)  
**Project Type**: Single-page web application  
**Performance Goals**: API responses < 200ms (local file I/O)  
**Constraints**: Zero external dependencies per constitution  
**Scale/Scope**: Single user, single machine

## Constitution Check

- ✅ Frontend: vanilla HTML/CSS/JS — no frameworks
- ✅ Backend: Node.js `http` module only — no Express
- ✅ Persistence: `data/tasks.json` only — no database
- ✅ Zero npm packages
- ✅ API response shape: `{ success, data, error }` on all endpoints
- ✅ IDs: `crypto.randomUUID()` (built-in)
- ✅ Input validation before any file I/O
- ✅ Server binds to 127.0.0.1 only

## Project Structure

```
/Users/vijaylama/Documents/SpecKitTutorial/
  index.html          — Single-page UI: form + task list
  styles.css          — All visual styles (layout, task states, empty state)
  app.js              — Frontend JS: fetch calls, DOM manipulation
  server.js           — Node.js HTTP server (entry point: node server.js)
  data/
    tasks.json        — Persistence layer; initialized to [] if absent
  .specify/           — SDD artifacts (constitution, specs, plans, tasks)
```

## API Design

| Method   | Route               | Spec      | Description                        |
|----------|---------------------|-----------|------------------------------------|
| GET      | /api/tasks          | SPEC-002  | Return all tasks (array)           |
| POST     | /api/tasks          | SPEC-001  | Create new task                    |
| PUT      | /api/tasks/:id      | SPEC-003  | Toggle completed on a task         |
| DELETE   | /api/tasks/:id      | SPEC-004  | Remove a task permanently          |
| GET      | /                   | —         | Serve index.html                   |
| GET      | /styles.css         | —         | Serve stylesheet                   |
| GET      | /app.js             | —         | Serve frontend JS                  |

All API endpoints return: `{ "success": boolean, "data": any, "error": string | null }`

## Data Model

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": false,
  "createdAt": "2026-05-04T10:30:00.000Z"
}
```

`data/tasks.json` is an array of task objects: `[task, task, ...]`

## Key Technical Decisions

| Decision | Rationale |
|----------|-----------|
| `crypto.randomUUID()` for IDs | Node.js 19+ built-in; zero dependencies |
| `fs.promises.readFile/writeFile` for persistence | Simple, built-in async file I/O |
| Serve static files directly from `server.js` | Avoids needing a separate static server |
| Frontend uses `fetch()` for all API calls | Modern, native, no polyfill needed |
| `Content-Type: application/json` header on all API responses | Consistent contract |
| Server binds to `127.0.0.1:3000` | Constitution security requirement |
| Tasks sorted newest-first on GET | SPEC-002 requirement |
| Initialize `data/tasks.json` to `[]` if missing | Graceful startup (SPEC-002 edge case) |

## Traceability

| Spec | API Endpoint(s) | Frontend | Files |
|------|-----------------|----------|-------|
| SPEC-001 (Create) | `POST /api/tasks` | form submit handler in `app.js` | `server.js`, `app.js`, `index.html` |
| SPEC-002 (View) | `GET /api/tasks` | `renderTaskList()` in `app.js` | `server.js`, `app.js`, `index.html`, `styles.css` |
| SPEC-003 (Complete) | `PUT /api/tasks/:id` | checkbox click handler in `app.js` | `server.js`, `app.js`, `styles.css` |
| SPEC-004 (Delete) | `DELETE /api/tasks/:id` | delete button handler in `app.js` | `server.js`, `app.js` |
