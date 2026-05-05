# Feature Specification: Delete Task

**Feature Branch**: `004-delete-task`  
**Created**: 2026-05-04  
**Status**: Draft

## User Scenarios & Testing

### User Story 1 - Permanently remove a task (Priority: P1)

As a user, I want to delete a task I no longer need so my list stays clean.

**Why this priority**: Without deletion, the list can only grow and becomes cluttered over time.

**Independent Test**: Create a task, click its delete button, and confirm it disappears from the list and is absent from `data/tasks.json`.

**Acceptance Scenarios**:

1. **Given** a task exists in the list, **When** I click the "Delete" button for that task, **Then** the task is removed from the list immediately without a page reload.
2. **Given** I deleted a task, **When** I refresh the page, **Then** the task is gone permanently (removed from `data/tasks.json`).
3. **Given** the list had only one task and I delete it, **When** the deletion succeeds, **Then** the empty-state message appears.

---

### Edge Cases

- What if I click Delete very quickly on multiple tasks? → Each delete is handled independently; all succeed.
- What if the task ID does not exist (already deleted)? → API returns 404 with `{ success: false, error: "Task not found" }`; the UI handles this gracefully.

## Requirements

### Functional Requirements

- **FR-001**: Each task in the list MUST have a "Delete" button.
- **FR-002**: Clicking "Delete" MUST send `DELETE /api/tasks/:id` to the server.
- **FR-003**: The API MUST remove the task from `data/tasks.json` and return `{ "success": true, "data": null, "error": null }`.
- **FR-004**: The task MUST be removed from the DOM immediately after the API responds successfully.
- **FR-005**: If the task ID does not exist, the API MUST return `{ "success": false, "data": null, "error": "Task not found" }` with HTTP 404.
- **FR-006**: If deleting the last task, the empty-state message (from SPEC-002) MUST appear.

### Key Entities

- **Task**: `{ id, title, description, completed, createdAt }`

## Success Criteria

- **SC-001**: Deleted task disappears from the list within 500ms.
- **SC-002**: Deleted task is absent from `data/tasks.json` after deletion.
- **SC-003**: Deleting the last task shows the empty-state message.

## Assumptions

- No confirmation dialog is shown before deletion in v1 (delete is immediate on click).
- Deletion is permanent; there is no "undo" or trash bin.
