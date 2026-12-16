---
title: Proxmox

subtitle: Encrypted, deduplicated backups for virtual machines and containers

description: >
  Protect your Proxmox clusters against data loss, ransomware, and
  misconfiguration. Plakar plugs into Proxmox as a native backup provider and
  streams each virtual machine into encrypted, deduplicated snapshots that are
  portable, verifiable, and restorable across clusters or storage backends.

technology_title: Proxmox backups are solid, but not complete

technology_description: >
  Proxmox Virtual Environment is a battle-tested open-source platform for
  running virtual machines and containers at scale. Its built-in backup tool,
  vzdump, handles the basics well. But native Proxmox backups are still tied to
  a single cluster, lack cross-environment portability, and offer no independent
  integrity guarantees.

  Plakar registers as a Proxmox VE backup provider. Backups run as regular
  Proxmox backup jobs, while Plakar adds deduplication, encryption, and snapshot
  management.

categories:
  - source
  - destination

seo_tags:
  - Proxmox backup
  - VM backup
  - container backup
  - Proxmox backup provider
  - ransomware protection
  - immutable snapshots
  - disaster recovery
  - encrypted VM backup
  - cross-cluster restore
  - deduplication
  - hypervisor backup

links:
  - type: community
    url: /docs/community/main/integrations/proxmox/
  - type: control-plane
    url: /docs/control-plane/resources/hypervisor/proxmox/

related:
  - vmware
  - kubernetes

edition:
  - community
  - control-plane

stage: stable

author:
  - type: partner
    name: FactorFX

date: 2026-04-11

resource: Proxmox

image: img/integrations/proxmox.png
---

## Why protecting Proxmox data matters

Proxmox includes strong built-in backup capabilities, but backup archives stored
on the same cluster or storage backend as your workloads are not truly
independent. A single failure, misconfiguration, or attack can affect both your
live machines and the backups protecting them.

Common risks in Proxmox environments:

- **Single-cluster exposure**: Backups stored locally or on cluster-attached
  storage share the same failure domain as the machines they protect.
- **No cross-environment portability**: Native Proxmox backups are tightly
  coupled to the cluster that created them, making restoration to a different
  environment difficult.
- **Storage misconfiguration**: Aggressive retention policies or accidental
  deletions can wipe backup archives before they are needed.
- **No integrity verification**: Without cryptographic validation, there is no
  reliable way to confirm a backup is intact until you attempt a restore.

For production workloads, compliance requirements, or multi-cluster
environments, Proxmox needs an independent safety net beyond what vzdump
provides on its own.

## What happens when a Proxmox cluster is compromised?

Proxmox exposes a web UI and REST API that are typically accessible over the
network. If an attacker gains access to a node or the management interface:

- **Total Loss**: Virtual machines and containers can be deleted or overwritten
  through the API. Backup archives stored on the same infrastructure are equally
  exposed.
- **Ransomware Encryption**: Malicious actors can encrypt live machine disks and
  backup archives simultaneously, leaving no clean copy to recover from.
- **No Recovery Path**: Without an independent, immutable backup stored outside
  the cluster, there is no way to recover deleted or encrypted workloads.

Plakar mitigates these risks by storing snapshots in an isolated Kloset,
encrypted end-to-end, and independent of the Proxmox cluster itself. Even if the
cluster is fully compromised, your backups remain intact.

## How Plakar secures your Proxmox workflows

Plakar integrates with Proxmox as a native backup provider, installed on each
node. A backup runs as a regular Proxmox backup job: you follow its progress and
cancel it from the Proxmox interface. Plakar streams each disk from Proxmox
straight into a snapshot. Each disk is stored separately, so two backups of an
unchanged VM share all their data.

- **Source Connector**: Back up a VM or a container into a secure Plakar Kloset,
  encrypted and deduplicated automatically. Each VM gets its own snapshot, with
  its own retention.
- **Destination Connector**: Restore verified snapshots back to any Proxmox
  node, whether the same cluster or a different one, using the native restore
  tools Proxmox already understands.
- **Inventory**: In Plakar Control Plane, list every VM and container of your
  Proxmox cluster, and protect new ones automatically with policies.

Plakar supports both local and remote operation:

- **Local mode**: Plakar runs directly on the Proxmox node.
- **Remote mode**: Plakar runs on a separate backup server and connects to one
  or more Proxmox nodes over SSH, enabling a single instance to manage backups
  across an entire fleet of hypervisors.

This enables backup strategies that go beyond what Proxmox offers natively:

- Store encrypted VM snapshots on object storage such as S3, Scaleway, OVH, or
  Exoscale.
- Deduplicate across backups and across machines that share a common base image,
  storing shared data only once.
- Inspect backups at a granular level via the CLI or UI without performing a
  full restore.
- Restore a VM under a new ID, alongside the original.
- Archive snapshots to cold storage or export them as portable ptar archives.
