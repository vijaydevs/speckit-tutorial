# Feature Specification: Create Task

**Feature Branch**: `001-create-task`  
**Created**: 2026-05-04  
**Status**: Draft

## User Scenarios & Testing

### User Story 1 - Submit a new task (Priority: P1)

As a user, I want to type a task title and optionally a description, then submit the form, so that a new task is added to my list.

**Why this priority**: Creating tasks is the foundational action — nothing else in the app works without it.

**Independent Test**: Open the app, fill in the title field, click "Add Task", and confirm the task appears in the list below the form.

**Acceptance Scenarios**:

1. **Given** the page is loaded and the form is visible, **When** I enter a title and click "Add Task", **Then** the new task appears at the top of the task list immediately without a page reload.
2. **Given** the page is loaded, **When** I enter a title and an optional description, **Then** both are saved and visible in the task list.
3. **Given** a task has been created, **When** I refresh the page, **Then** the task is still in the list (it persisted to data/tasks.json).

---

### User Story 2 - Validation prevents empty submissions (Priority: P2)

As a user, I should be prevented from submitting a task with no title so the list stays meaningful.

**Why this priority**: Data integrity. An empty-title task has no value and would clutter the list.

**Independent Test**: Click "Add Task" with an empty title field and confirm an error message appears and no task is added.

**Acceptance Scenarios**:

1. **Given** the title field is empty, **When** I click "Add Task", **Then** an inline error message appears (e.g., "Title is required") and no task is added to the list.
2. **Given** the title field contains only whitespace, **When** I click "Add Task", **Then** the same validation error appears.
3. **Given** a valid title is entered after a failed submission, **When** I click "Add Task", **Then** the task is created successfully and the error clears.

---

### Edge Cases

- What happens when the title is exactly 200 characters? → Should succeed.
- What happens when the title is 201 characters? → Should be blocked with a validation error.
- What happens when description exceeds 1000 characters? → Should be blocked with a validation error.
- What if the form is submitted twice quickly? → Only one task should be created.

## Requirements

### Functional Requirements

- **FR-001**: System MUST display a form with a "Title" text input and a "Description" textarea on page load.
- **FR-002**: System MUST validate that the title is non-empty and ≤ 200 characters before creating a task.
- **FR-003**: System MUST validate that the description, if provided, is ≤ 1000 characters.
- **FR-004**: System MUST create a task with a unique ID (UUID v4), the provided title/description, `completed: false`, and an ISO-8601 `createdAt` timestamp.
- **FR-005**: System MUST persist the new task to `data/tasks.json`.
- **FR-006**: System MUST return `{ "success": true, "data": <newTask>, "error": null }` on success.
- **FR-007**: System MUST return `{ "success": false, "data": null, "error": "<message>" }` on validation failure.
- **FR-008**: The task MUST appear in the list immediately after creation without a full page reload.
- **FR-009**: The form inputs MUST be cleared after successful submission.

### Key Entities

- **Task**: `{ id: string, title: string, description: string, completed: boolean, createdAt: string }`

## Success Criteria

- **SC-001**: A task created via the form appears in the list within 500ms of clicking "Add Task".
- **SC-002**: The task survives a page refresh (confirmed in `data/tasks.json`).
- **SC-003**: Submitting an empty title shows an error and does NOT add a task to the list.

## Assumptions

- The app runs on `http://localhost:3000` during development.
- A single user uses the app at a time (no concurrency handling required).
- Mobile layout is out of scope; desktop browser only.
