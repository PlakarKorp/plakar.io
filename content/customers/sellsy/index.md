---
title: "How Sellsy backs up 170 million objects across two Scaleway regions"
description:
  "A replica is not a backup. With Plakar, Sellsy keeps encrypted, verifiable
  snapshots of their customer data in a second Scaleway region."
customer: "Sellsy"
draft: true
# The object count is set here, in the title and in the first stat.
objects: "170 million"
list_calls: "170,000"
stats:
  - value: "170M+"
    label: "objects in one bucket of customer documents"
  - value: "35 TB"
    label: "snapshotted in full on every run, only the differences stored"
  - value: "65% less storage"
    label: "documents kept in 12 TB, deduplicated and compressed"
---

## The customer

**Company:** [Sellsy](https://go.sellsy.com/) powers French small and medium
size businesses sales through a powerful software suite that includes: CRM,
quotes and invoices, payments, treasury and electronic invoicing. Founded in
2009 and headquartered in La Rochelle, it serves more than 23,000 customers and
is part of TeamSystem.

**Team:** Infrastructure, led by Quentin Loupot, Head of Infrastructure

**Products used:** [Plakar Control Plane](/solutions/control-plane/), Plakar
[S3 integration](/integrations/s3/),
[Scaleway Object Storage](https://www.scaleway.com/en/object-storage/)

## The problem

Sellsy has been
[ISO/IEC 27001 certified](https://go.sellsy.com/informations-legales/securite-des-donnees)
since August 2025. After joining TeamSystem in September 2025, the team also set
out to strengthen compliance on files and backups. However, the scale was a
challenge. The S3 API returns at most 1,000 objects per list call. That is
{{< param list_calls >}} calls just to list the bucket, so the team wrote its
own tool for it.

The bucket at stake is one of several: it holds Sellsy's customer documents,
about {{< param objects >}} objects and 35 TB. The team had three main
requirements:

- **History, not a copy.** Documents are overwritten in place when they change,
  so a bad overwrite or a deleted prefix has to be recoverable from an earlier
  point in time.
- **Encryption without doubling the bill.** ISO 27001 means data encrypted
  everywhere it is stored, backups included, without paying for a second full
  copy.
- **Something that holds at this scale.** {{< param objects >}} objects, and
  more every day.

| Approach considered                                 | Why it wasn't enough                                                                                                                                                                   |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Replicating or copying the bucket to another region | A copy at one instant: no history, and at least twice the storage. A file overwritten by mistake is overwritten in the copy too                                                        |
| Building a rclone copy script in-house              | The team needed snapshots with history, and deduplication of files stored more than once. Performance and recovery from an interruption during the copy process were not satisfactory. |
| Off-the-shelf S3 backup tools                       | Nothing the team found covered the whole problem                                                                                                                                       |

Large-scale object storage, such as datasets containing {{< param objects >}}
small items, frequently causes traditional backup tools to stall: with this many
small objects, time is spent handling individual requests rather than
transferring data volume.

## The solution

Sellsy chose a French cloud on purpose. Plakar keeps the backup at Scaleway, in
a second region: a copy that does not depend on the Paris region, with the same
provider and the same S3 API, written to Scaleway Object Storage as a
[native store](/docs/control-plane/apps/stores/).

Plakar Control Plane runs on a virtual machine at Scaleway and takes a snapshot
of the bucket every three days, each one browsable from the Control Plane.

![How Sellsy keeps snapshots of its documents in a second region: Plakar Control Plane, running on a virtual machine at Scaleway, deduplicates, compresses and encrypts objects from Scaleway Object Storage in the Paris region, then writes only new encrypted chunks to Object Storage in a second region.](how-it-works.png)

{{< customer-quote name="Quentin Loupot" role="Head of Infrastructure, Sellsy" photo="img/general/quentin-loupot.png" >}}
A replica is still a copy somewhere else at one point in time: no snapshots, no
increments. One wrong move and it's gone. With Plakar, every run is a snapshot
that production can't overwrite. {{< /customer-quote >}}

Chunks are encrypted on the Plakar instance, before they reach the store.
Objects are split into chunks,
[deduplicated and compressed](/solutions/cost-efficiency/) before they are
written: the first snapshot of the 35 TB bucket took about 12 TB, and each new
snapshot only adds what changed. A snapshot's integrity can be checked without
restoring it.

{{< customer-quote name="Quentin Loupot" role="Head of Infrastructure, Sellsy" photo="img/general/quentin-loupot.png" >}}
I've been looking for the right solution for months. S3 buckets are always used
as backup destinations, yet no tool actually offers to back up the buckets
themselves. We could have scripted a simple copy, but managing versioning,
deduplication, and encryption at this scale would have been extremely
challenging. {{< /customer-quote >}}

At this scale, tuning matters. We raised the concurrency to fit the bucket and
reworked the cache so that each new snapshot only reads the objects that
changed. Since then, a pass over all {{< param objects >}} objects takes 30
hours, with far fewer files to sync and far less bandwidth.

No new lock-in either: the [Plakar engine is open source](/plakar-community/),
so Sellsy's backups stay readable and restorable with it, with or without Plakar
Control Plane.
