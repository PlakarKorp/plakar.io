---
title: "Alerts"
date: "2026-12-11T00:00:00Z"
weight: 3
summary:
  "Choose who receives each alert of an organization, per alert type, SLA and
  environment."
---

# Alerts

Plakar Control Plane raises an alert when something in an organization needs
attention. Each alert is sent by [email](./email-and-smtp) and to the
organization's [webhook](./webhooks). The **Governance -> Alerts** page decides
who receives it, so that, for example, a full quota reaches the people who
manage storage and a missed backup reaches the owner of the SLA.

There are four alert types:

- **Quota:** the storage of the organization reached the warning threshold or
  the hard limit of its [quota](../../access-control/organizations#quota).
- **Store integrity:** an object of a store failed its
  [integrity check](../../apps/stores).
- **SLA at risk:** the start window of an SLA policy closed and no backup has
  started yet.
- **SLA deviation:** a backup of an SLA policy was missed.

The two SLA alerts are described in
[SLA alerts](../../compliance/sla-adherence#sla-alerts).

![](../images/alerts.png)

## Rules

A rule picks the alerts it applies to and says where they go.

It picks alerts by alert type, SLA policy and environment. Each field is
optional, and a field left empty matches any value. A rule for the `production`
environment with no type or policy set catches every production alert. SLA
policies only apply to the two SLA alerts, and quota alerts have no environment.

It sends the alerts to its email addresses, and to the webhook when **Send to
the webhook of the organization** is checked. A rule with no address and no
webhook silences the alerts it picks.

When several rules match an alert, only the most specific one applies. A rule
that sets an SLA policy wins over one that does not. Between rules that agree on
that, one that sets an environment wins, then one that sets an alert type.

Deleting an SLA policy or an environment also deletes the rules that name it.

## Default recipient

An alert that no rule matches is emailed to the default recipient, and sent to
the webhook if the webhook subscribes to it. An organization without a default
recipient uses the one of the organization above it. When none is set, these
alerts send no email.

## Permissions

Anyone who can view the settings of the organization can view the page, such as
the [Operator](../../access-control/permissions/operator) and
[Auditor](../../access-control/permissions/auditor). Changing the rules or the
default recipient needs the right to update the settings, held by the
[Owner](../../access-control/permissions/owner),
[Administrator](../../access-control/permissions/administrator) and
[Organization Admin](../../access-control/permissions/organization-admin).
