# Feature Specification: View Tasks

**Feature Branch**: `002-view-tasks`  
**Created**: 2026-05-04  
**Status**: Draft

## User Scenarios & Testing

### User Story 1 - See all tasks on page load (Priority: P1)

As a user, I want to see all my tasks when I open the app so I know what I need to do.

**Why this priority**: Viewing tasks is the read path that everything else depends on — you can't complete or delete what you can't see.

**Independent Test**: Add tasks via the API directly (or via the form), then open the app and confirm all tasks appear in the list.

**Acceptance Scenarios**:

1. **Given** there are tasks in `data/tasks.json`, **When** I open the app, **Then** all tasks are displayed in the list sorted by creation date (newest first).
2. **Given** there are no tasks, **When** I open the app, **Then** an empty-state message is shown (e.g., "No tasks yet. Add one above!").
3. **Given** tasks are displayed, **When** I look at each task, **Then** I can see the title, description (if any), and creation date.

---

### User Story 2 - Distinguish completed vs. pending tasks visually (Priority: P2)

As a user, I want completed tasks to look different from pending ones so I can quickly scan my list.

**Why this priority**: Visual distinction is essential for usability once marking tasks as complete is implemented.

**Independent Test**: Set a task's `completed` field to `true` in `data/tasks.json`, reload the app, and confirm it renders differently from incomplete tasks.

**Acceptance Scenarios**:

1. **Given** a task has `completed: true`, **When** the task list renders, **Then** that task has a visual indicator of completion (strikethrough text and/or a different background color).
2. **Given** a task has `completed: false`, **When** the task list renders, **Then** it appears in the default (normal) style.

---

### Edge Cases

- What if `data/tasks.json` does not exist yet? → The server treats it as an empty array and the empty-state message shows.
- What if `data/tasks.json` is malformed JSON? → The server returns an empty array (graceful degradation) rather than crashing.
- What if the task list has 100+ tasks? → All tasks render; no pagination required for this version.

## Requirements

### Functional Requirements

- **FR-001**: System MUST fetch all tasks from `GET /api/tasks` when the page loads.
- **FR-002**: System MUST display tasks sorted by `createdAt` descending (newest first).
- **FR-003**: Each task row MUST display: title, description (if present), and a human-readable creation date.
- **FR-004**: System MUST show an empty-state message when the task list is empty.
- **FR-005**: Tasks with `completed: true` MUST be visually styled differently (e.g., struck-through title).
- **FR-006**: The task list MUST update without a page reload when a new task is added.
- **FR-007**: `GET /api/tasks` MUST return `{ "success": true, "data": [<tasks>], "error": null }`.

### Key Entities

- **Task**: `{ id, title, description, completed, createdAt }`

## Success Criteria

- **SC-001**: All tasks in `data/tasks.json` appear on the page after load.
- **SC-002**: Completed tasks are visually distinguishable from pending tasks at a glance.
- **SC-003**: Empty-state message appears when there are no tasks.

## Assumptions

- Tasks are not paginated in v1.
- The creation date is displayed in a human-readable locale format (not raw ISO-8601).
- Description is optional; if absent, the description field is not shown for that task.
