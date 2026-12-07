---
title: "Scheduling"
date: "2026-11-30T00:00:00Z"
weight: 7
summary:
  "Declaring backup, check, sync and prune schedules with the schedule module."
---

# Scheduling

The `schedule` module declares a recurring [task](../../../scheduling/tasks) and
the rules that trigger it. One module covers the four task types, selected by
`type`: `backup`, `check`, `sync` and `prune`.

A task acts on one or two apps, named with `origin` and `target`:

| Type     | `origin`   | `target`            |
| -------- | ---------- | ------------------- |
| `backup` | the source | the store           |
| `sync`   | the store  | the store synced to |
| `check`  | the store  | none                |
| `prune`  | the store  | none                |

## How a schedule is identified

The module identifies a scheduled task by its `type`, `origin`, `target` and
`labels`, and manages one task for each combination.

Changing one of those four options in a playbook manages a different task. The
old task stays in Plakar Control Plane until a task with `state: absent` and its
previous values removes it. Several check schedules on one store are told apart
by their labels.

When two tasks in PCP already share the same type, origin, target and labels,
the module fails and asks for the duplicates to be removed.

## Recurrence

A schedule runs because of its `rules`, and at least one is required.
`periodicity` is the interval between runs in seconds. `jitter` adds a random
delay to each run, and `start` sets when the rule starts.

```yaml
- name: Back up the production database every night
  plakarkorp.plakar.schedule:
    type: backup
    origin: Production DB
    target: S3 Store
    labels: [nightly]
    rules:
      - periodicity: 86400
```

Each rule has its own `enabled` option, and the schedule has one that stops it
from running at all.

## Labels

A backup schedule applies its `labels` to every restore point it creates. A
check or prune schedule acts only on restore points carrying those labels, so
one store can hold several sets of restore points governed by different rules.

`ignores` applies to backups alone, and holds the path patterns to leave out.

## Retention

A prune schedule carries its retention rule in `retention` and `group_by`, with
the same buckets as the [prune module](./operations#pruning).

```yaml
- name: Keep a daily restore point for a week
  plakarkorp.plakar.schedule:
    type: prune
    origin: S3 Store
    retention:
      day: 7
      per_day: 1
    group_by: dataset
    rules:
      - periodicity: 86400
```

## Updates

The module always manages `rules` and `enabled`. `ignores`, `retention`,
`group_by`, `priority`, `concurrency` and `miss_strategy` keep their value in
PCP when the playbook leaves them out, so a task that restates only the rules of
a prune schedule keeps its retention.

A task with `state: absent` reports no change when its origin or target no
longer exists, so a schedule and its connectors can be removed in either order.
