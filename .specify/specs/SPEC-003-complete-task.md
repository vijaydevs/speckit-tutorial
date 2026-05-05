# Feature Specification: Complete Task

**Feature Branch**: `003-complete-task`  
**Created**: 2026-05-04  
**Status**: Draft

## User Scenarios & Testing

### User Story 1 - Mark a task as complete (Priority: P1)

As a user, I want to click a checkbox next to a task to mark it as done, so I can track my progress.

**Why this priority**: Completing tasks is the primary value action in a task manager.

**Independent Test**: Create a task, click its checkbox, and confirm the task's visual appearance changes and `completed: true` is persisted.

**Acceptance Scenarios**:

1. **Given** a task with `completed: false`, **When** I click its checkbox, **Then** the task is visually marked as complete (strikethrough + style change) immediately without a page reload.
2. **Given** I marked a task complete, **When** I refresh the page, **Then** the task still shows as complete (persisted in `data/tasks.json`).
3. **Given** a task with `completed: true`, **When** I click its checkbox again, **Then** the task is toggled back to incomplete.

---

### Edge Cases

- What if the PUT request fails (network error)? → The checkbox state should revert to its previous value and an error message should show briefly.
- What happens if I rapidly toggle the same task multiple times? → The last toggle wins; no race conditions create inconsistent state.

## Requirements

### Functional Requirements

- **FR-001**: Each task in the list MUST have a clickable checkbox.
- **FR-002**: Clicking the checkbox MUST send `PUT /api/tasks/:id` with `{ "completed": <toggled boolean> }`.
- **FR-003**: The API MUST toggle the `completed` field and persist it to `data/tasks.json`.
- **FR-004**: The task's visual style MUST update immediately after the API responds successfully.
- **FR-005**: `PUT /api/tasks/:id` MUST return `{ "success": true, "data": <updatedTask>, "error": null }`.
- **FR-006**: If the task ID does not exist, the API MUST return `{ "success": false, "data": null, "error": "Task not found" }` with HTTP 404.

### Key Entities

- **Task**: `{ id, title, description, completed, createdAt }`

## Success Criteria

- **SC-001**: Clicking a checkbox updates the visual state within 500ms.
- **SC-002**: The `completed` state survives a page refresh.
- **SC-003**: A completed task is visually distinguishable at a glance (see SPEC-002).

## Assumptions

- Toggling is a simple flip of `completed`; the server does not accept a body — it just inverts the current value.
- No "completed at" timestamp is tracked in v1.
