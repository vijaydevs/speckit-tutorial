# Tasks: Task Manager Implementation

**Plan**: PLAN-001-task-manager-architecture.md  
**Specs**: SPEC-001 (Create), SPEC-002 (View), SPEC-003 (Complete), SPEC-004 (Delete)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the bare project scaffold before any feature work.

- [x] T001 Create `data/` directory and initialize `data/tasks.json` to `[]`
- [x] T002 Create `server.js` with HTTP server skeleton (listen on 127.0.0.1:3000, serve static files for `/`, `/styles.css`, `/app.js`, return 404 for unknown routes)
- [x] T003 [P] Create `index.html` with HTML skeleton (head, empty `<main>`, link to styles.css and app.js)
- [x] T004 [P] Create `styles.css` with base reset and layout styles

**Checkpoint**: `node server.js` starts without error; `http://localhost:3000` returns a blank page with no console errors.

---

## Phase 2: Foundational (Data Layer)

**Purpose**: Read/write helpers for `data/tasks.json` that ALL API routes depend on.

**⚠️ CRITICAL**: No API route work can begin until this phase is complete.

- [x] T005 Add `readTasks()` async function to `server.js`: reads `data/tasks.json`, returns parsed array; if file missing, returns `[]`
- [x] T006 Add `writeTasks(tasks)` async function to `server.js`: serializes the array and writes it to `data/tasks.json` atomically
- [x] T007 Add `sendJSON(res, statusCode, body)` helper to `server.js`: sets Content-Type header and writes JSON response body

**Checkpoint**: The three helper functions exist in `server.js` and are syntactically correct. The server still starts.

---

## Phase 3: SPEC-002 — View Tasks (Priority: P1) 🎯 First Working Feature

**Goal**: `GET /api/tasks` returns all tasks; the frontend renders them on page load.

**Independent Test**: Manually add objects to `data/tasks.json`, start the server, open the browser, confirm they appear in the list.

### Backend — T008

- [x] T008 [US2] Implement `GET /api/tasks` route in `server.js`:
  - Call `readTasks()`
  - Sort by `createdAt` descending
  - Respond with `{ success: true, data: tasks, error: null }`

### Frontend — T009, T010, T011

- [x] T009 [US2] Add `renderTaskList(tasks)` function to `app.js`:
  - Accepts an array of task objects
  - Clears the current list DOM
  - For each task: creates a `<li>` with title, description (if present), formatted date, checkbox, and delete button
  - If array is empty: renders empty-state message "No tasks yet. Add one above!"
  - Applies `completed` CSS class to tasks where `completed: true`
- [x] T010 [US2] Add `loadTasks()` async function to `app.js`:
  - Calls `GET /api/tasks`
  - Calls `renderTaskList()` with the result
- [x] T011 [US2] Add DOM-ready handler in `app.js` that calls `loadTasks()` on page load
- [x] T012 [US2] Add task list HTML structure to `index.html`: `<ul id="task-list">` below the form placeholder
- [x] T013 [US2] Add CSS in `styles.css` for: task list, task item, completed task style (strikethrough), empty-state message

**Checkpoint**: Tasks in `data/tasks.json` appear in the browser on load. Completed tasks are visually different. Empty state shows when list is empty.

---

## Phase 4: SPEC-001 — Create Task (Priority: P1) 🎯 Core Write Path

**Goal**: Form submission creates a task via `POST /api/tasks`; task appears in list immediately.

**Independent Test**: Fill the form, click "Add Task", confirm the task appears in the list without a page reload and is in `data/tasks.json`.

### Backend — T014

- [x] T014 [US1] Implement `POST /api/tasks` route in `server.js`:
  - Parse JSON request body
  - Validate: title present, non-empty after trim, ≤ 200 chars; description ≤ 1000 chars if provided
  - On validation failure: respond 400 with `{ success: false, data: null, error: "<message>" }`
  - On success: create task object `{ id: crypto.randomUUID(), title, description: description || '', completed: false, createdAt: new Date().toISOString() }`
  - Prepend to tasks array (newest first) and call `writeTasks()`
  - Respond 201 with `{ success: true, data: newTask, error: null }`

### Frontend — T015, T016, T017

- [x] T015 [US1] Add form HTML to `index.html`: `<form id="task-form">` with `<input id="title-input">`, `<textarea id="desc-input">`, `<button type="submit">Add Task</button>`, and `<p id="form-error" class="error hidden"></p>`
- [x] T016 [US1] Add `createTask(title, description)` async function to `app.js`:
  - POST to `/api/tasks` with JSON body
  - On success: prepend the new task to the DOM via `renderTaskList` (or prepend a single task node)
  - On error: display the error message in `#form-error`
- [x] T017 [US1] Add form submit handler in `app.js`:
  - Prevents default form submission
  - Reads title/description from inputs
  - Calls `createTask()`
  - On success: clears the form inputs and hides error
- [x] T018 [US1] Add CSS in `styles.css` for: form layout, error message style, hidden utility class

**Checkpoint**: Submitting the form adds a task to the list (no reload). Empty title shows an error. Page refresh retains the task.

---

## Phase 5: SPEC-003 — Complete Task (Priority: P2)

**Goal**: Clicking a task's checkbox toggles `completed` via `PUT /api/tasks/:id`.

**Independent Test**: Click a checkbox — confirm the task style changes immediately and the state persists after page refresh.

### Backend — T019

- [x] T019 [US3] Implement `PUT /api/tasks/:id` route in `server.js`:
  - Extract `id` from URL path
  - Find task in array; if not found respond 404 with `{ success: false, data: null, error: "Task not found" }`
  - Toggle `task.completed` (flip boolean)
  - Call `writeTasks()`
  - Respond 200 with `{ success: true, data: updatedTask, error: null }`

### Frontend — T020

- [x] T020 [US3] Add checkbox click handler in `app.js` (delegated event on `#task-list`):
  - On checkbox change: call `PUT /api/tasks/:id`
  - On success: toggle the `completed` CSS class on the task's `<li>`
  - On error: revert checkbox state and show a brief error (console.error is acceptable)

**Checkpoint**: Checkbox toggles task style in-place. State persists after page refresh. Clicking again reverts.

---

## Phase 6: SPEC-004 — Delete Task (Priority: P2)

**Goal**: Clicking "Delete" removes the task via `DELETE /api/tasks/:id`.

**Independent Test**: Click Delete on a task — confirm it disappears from the DOM and is absent from `data/tasks.json`.

### Backend — T021

- [x] T021 [US4] Implement `DELETE /api/tasks/:id` route in `server.js`:
  - Extract `id` from URL path
  - Find task; if not found respond 404 with `{ success: false, data: null, error: "Task not found" }`
  - Filter task out of array and call `writeTasks()`
  - Respond 200 with `{ success: true, data: null, error: null }`

### Frontend — T022

- [x] T022 [US4] Add delete button click handler in `app.js` (delegated event on `#task-list`):
  - On delete button click: call `DELETE /api/tasks/:id`
  - On success: remove the task's `<li>` from the DOM
  - If list is now empty: show empty-state message
  - On error: console.error (graceful degradation)

**Checkpoint**: Delete button removes task from DOM and file. Deleting last task shows empty-state message.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [x] T023 Add CORS headers in `server.js` to restrict to localhost only (origin check)
- [x] T024 [P] Add `<title>Task Manager</title>` and favicon meta in `index.html`
- [x] T025 [P] Add responsive layout styles in `styles.css` (max-width container, centered)
- [ ] T026 Verify all 4 spec acceptance criteria manually (walkthrough checklist below)

---

## Final Verification Checklist (Phase 7)

### SPEC-001 Create Task
- [ ] Form visible on page load with title input and description textarea
- [ ] Submitting with valid title creates task and shows it in list (no reload)
- [ ] Task persists after page refresh
- [ ] Empty title submission shows error, adds no task
- [ ] Whitespace-only title shows error
- [ ] Error clears on next successful submission
- [ ] Form clears after successful submission

### SPEC-002 View Tasks
- [ ] All tasks in `data/tasks.json` appear on page load
- [ ] Tasks sorted newest first
- [ ] Title, description, and creation date visible
- [ ] Empty state message when list is empty
- [ ] Completed tasks styled differently

### SPEC-003 Complete Task
- [ ] Checkbox present on each task
- [ ] Clicking checkbox changes visual style immediately
- [ ] Completed state persists after page refresh
- [ ] Clicking again reverts to incomplete

### SPEC-004 Delete Task
- [ ] Delete button present on each task
- [ ] Clicking Delete removes task from DOM immediately
- [ ] Task absent from `data/tasks.json` after deletion
- [ ] Deleting last task shows empty-state message

---

## Dependencies & Execution Order

```
T001 → T002 → T003, T004 (parallel)
T005, T006, T007 (parallel, after T002)
T008 → T009 → T010 → T011, T012, T013 (after data layer)
T014 → T015, T016, T017, T018 (parallel front/back)
T019 → T020
T021 → T022
T023, T024, T025, T026 (polish, after all features)
```
