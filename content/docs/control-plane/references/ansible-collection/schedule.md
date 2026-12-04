---
title: "schedule"
date: "2026-11-30T00:00:00Z"
weight: 18
summary: "Manage scheduled Plakar tasks."
---

# schedule

Written `plakarkorp.plakar.schedule` in a task.

Manage scheduled Plakar tasks.

Creates, updates and deletes scheduled tasks — recurring backups, checks, syncs
and prunes — in the Plakar management API.

The API does not persist a task's name, so a task is addressed by what it does
instead - its type, its origin and target connectors, and its labels. Together
those four options are the task's identity; changing any of them in the playbook
manages a different task, it does not rename the existing one.

Consequently the module manages at most one task per (type, origin, target,
labels) tuple. Several check tasks on one store are told apart by their labels,
which is also how a check is scoped to the snapshots of one resource.

## Examples

```yaml
- name: Back up web-01 every minute
  plakarkorp.plakar.schedule:
    name: web-01 backup
    type: backup
    origin: web-01 data
    target: Demo store
    labels: [host:web-01]
    rules:
      - periodicity: 60

- name: Verify web-01 snapshots every minute
  plakarkorp.plakar.schedule:
    name: web-01 restore test
    type: check
    origin: Demo store
    labels: [host:web-01]
    rules:
      - periodicity: 60

- name: Stop pruning the archive store
  plakarkorp.plakar.schedule:
    type: prune
    origin: Archive
    state: absent
```

## Options

| Option            | Type         | Required | Default   | Description                                                                                                                                                                                                                                                                                                                                                                                                        |
| ----------------- | ------------ | -------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `api_key`         | str          | No       |           | API key of a service account, as minted by the Plakar API (`pcp_ak_...`). API keys authenticate without a second factor and are bound to one organization. The service account must hold a role in the organization (the `operator` role suffices for running backups and restores); without a grant the API answers with empty lists rather than errors. Falls back to the `PLAKAR_API_KEY` environment variable. |
| `api_url`         | str          | No       |           | Base URL of the Plakar management API, for example `https://plakar.example.com`. Falls back to the `PLAKAR_API_URL` environment variable.                                                                                                                                                                                                                                                                          |
| `concurrency`     | int          | No       |           | How many jobs of this task may run at once.                                                                                                                                                                                                                                                                                                                                                                        |
| `description`     | str          | No       |           | Description sent when creating or updating the task; decorative, like `name`.                                                                                                                                                                                                                                                                                                                                      |
| `enabled`         | bool         | No       | `true`    | Whether the schedule as a whole fires.                                                                                                                                                                                                                                                                                                                                                                             |
| `group_by`        | str          | No       |           | Snapshot grouping for a `prune`'s retention rules.                                                                                                                                                                                                                                                                                                                                                                 |
| `ignores`         | list of str  | No       |           | Path patterns a `backup` excludes.                                                                                                                                                                                                                                                                                                                                                                                 |
| `labels`          | list of str  | No       | `[]`      | Labels for the task. A backup tags its snapshots with them; a check or prune selects the snapshots carrying them. Part of the task's identity (see the module description).                                                                                                                                                                                                                                        |
| `miss_strategy`   | str          | No       |           | What to do with runs missed while the scheduler was down.                                                                                                                                                                                                                                                                                                                                                          |
| `name`            | str          | No       |           | Display name sent when creating or updating the task. The API does not store it, so it plays no part in matching; it is purely decorative.                                                                                                                                                                                                                                                                         |
| `organization_id` | str          | No       |           | UUID of the organization to operate in, when different from the one the API key is bound to. The badge is re-scoped once per organization and cached for the duration of the task.                                                                                                                                                                                                                                 |
| `origin`          | str          | Yes      |           | Name of the origin connector; a source for `backup`, a store for every other type.                                                                                                                                                                                                                                                                                                                                 |
| `priority`        | int          | No       |           | Scheduling priority of the task's jobs.                                                                                                                                                                                                                                                                                                                                                                            |
| `retention`       | dict         | No       |           | Retention buckets for a `prune`, as a mapping of bucket name (`minute`, `per_minute`, `hour`, `per_hour`, `day`, `per_day`, `week`, `per_week`, `month`, `per_month`, `year`, `per_year`) to a positive count.                                                                                                                                                                                                     |
| `rules`           | list of dict | No       |           | The recurrence rules of the schedule. At least one is required when the task exists.                                                                                                                                                                                                                                                                                                                               |
| `state`           | str          | No       | `present` | Whether the scheduled task should exist. One of `present`, `absent`.                                                                                                                                                                                                                                                                                                                                               |
| `target`          | str          | No       |           | Name of the target store. Required for `backup` and `sync`; the other types take none.                                                                                                                                                                                                                                                                                                                             |
| `timeout`         | int          | No       | `30`      | Timeout in seconds for each individual API request (not for job completion; the action modules have `wait_timeout` for that).                                                                                                                                                                                                                                                                                      |
| `type`            | str          | Yes      |           | The operation the schedule performs. `backup` reads its `origin` source and writes to its `target` store; `sync` replicates its `origin` store to its `target` store; `check` and `prune` act on their `origin` store and take no target. One of `backup`, `check`, `sync`, `prune`.                                                                                                                               |
| `validate_certs`  | bool         | No       | `true`    | Whether to validate TLS certificates when talking to the API.                                                                                                                                                                                                                                                                                                                                                      |

### Suboptions of `rules`

| Option        | Type | Required | Default | Description                                                   |
| ------------- | ---- | -------- | ------- | ------------------------------------------------------------- |
| `enabled`     | bool | No       | `true`  | Whether the rule fires.                                       |
| `jitter`      | int  | No       |         | Random delay, in seconds, added to each run.                  |
| `periodicity` | int  | Yes      |         | Seconds between two runs.                                     |
| `start`       | str  | No       |         | ISO8601 time the rule starts at; unset starts it immediately. |

## Returns

| Key         | Type        | Returned                            | Description                                                  |
| ----------- | ----------- | ----------------------------------- | ------------------------------------------------------------ |
| `diff_keys` | list of str | on update                           | The option names whose values differed and drove the update. |
| `task`      | dict        | when the task exists or was created | The scheduled task acted on.                                 |
