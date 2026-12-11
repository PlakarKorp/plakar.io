---
title: "SLA Adherence"
date: "2026-12-10T00:00:00Z"
weight: 2
summary:
  "How Plakar Control Plane judges whether the backups of an SLA policy were
  taken on time, reports and attests its adherence, and alerts on deviations."
---

# SLA Adherence

Plakar Control Plane checks every backup an [SLA policy](./policies) expects
against what actually ran. It reports how well each policy kept its plan, and
alerts when it does not.

## Slots

Each expected backup of a source is a slot, which lasts until the next one is
due. A slot is **met** when a restore point is made during it, **late** when the
restore point comes after the [start window](./policies#start-time-and-window)
of the tier, and **missed** otherwise. A missed slot is final one slot length
after its end, at most 24 hours, so a long backup can still finish. Slots are
judged against the rules that applied when they were due, so editing a policy
does not change past results.

## Adherence rate

The adherence rate of a policy is the average score of its tiers, and a tier
scores the share of its slots met or late. Hourly and daily tiers are scored
over 30 days, weekly and monthly tiers over 12 months, and yearly tiers over all
time, so a missed yearly backup is not hidden among hourly ones. A new policy
has no rate until its first slot is final.

The SLA page of a policy shows its adherence rate, how old the newest restore
point of its worst-covered source is against its RPO, the days with a missed
slot over the last 90 days, and its latest late and missed backups.

![](../images/sla-adherence.png)

## Missed backups

Each missed backup records why it was missed:

- **The store was not ready:** check the [store](../../apps/stores) of the tier.
- **No backup was scheduled:** check that the source still matches the
  [scope](./policies#scope) and shares the [data residency](./residency) of the
  store.
- **No backup ran:** check the schedule in the
  [policy scheduler](../../scheduling/policy-scheduler).
- **The backup failed, was canceled or ended with no snapshot:** check the job
  in the [job history](../../scheduling/job-history).
- **The backup was still running at the end of the slot:** it takes longer than
  the time between two backups of the tier.

## Adherence report

The adherence report gives the expected, met, late and missed backups and the
score of every policy, resource and tier over a period of up to 400 days ending
yesterday, with the policy revisions that applied. Days whose slots are not
final yet are not counted.

Like the [residency attestation](./residency#residency-attestation), the report
is signed when it is taken, and also lists the late and missed backups of the
last 90 days. `JSONL` is the only signed format. `CSV`, `PDF`, `CEF` and `LEEF`
are not signed.

Taking a report needs the right to view the audit log, held by the
[Auditor](../../access-control/permissions/auditor),
[Compliance Officer](../../access-control/permissions/compliance-officer) and
[Monitoring / SIEM Collector](../../access-control/permissions/siem-collector),
among others.

## SLA alerts

Two alerts follow the [alert rules](../../operations/alerts), so early warnings
and deviations can go to different people. Both are sent once per policy, with
the affected resources.

**SLA at risk** is raised when the start window of a slot closes with no backup
started, while a backup can still keep the slot. A tier without a window gets 30
minutes. The alert is lifted when a backup starts or the slot is final.

**SLA deviation** is raised when a slot is missed, not when it is late. It is
repeated after 1, 2, 4, 8 and 16 hours, then daily, and at once when another
resource is affected. A last email says when every resource is back on plan.
