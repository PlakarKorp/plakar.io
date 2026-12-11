---
title: "Resilience as code at Alan: 20 TB of health data, backed up outside AWS"
description:
  "How Alan built an independent, HDS-compliant recovery copy of its largest
  PostgreSQL databases with Plakar and Scaleway Object Storage."
customer: "Alan"
logo: "img/general/alan-logo.png"
stats:
  - value: "~20 TB"
    label: "main PostgreSQL database protected"
  - value: "5.4 TB"
    label: "holds 30 days of daily backups, outside AWS"
  - value: "1"
    label: "key holder: Alan. Neither Plakar nor Scaleway can read the data"
---

## The customer

**Company:** [Alan](https://alan.com/), valued at €5B, is a health insurer
covering [1M+ members and 37,000 companies](https://alan.com/en/press-room)
across France, Spain, Belgium and Canada, including
[130,000 civil servants at France's Ministry of Finance](https://alan.com/en/blog/discover-alan/a/alan-2026-q1-letter-to-shareholders).
It has 790+ employees and more than €800M in annual recurring revenue.

**Team:** [Pierrick Gicquelais](https://fr.linkedin.com/in/pierrick-gicquelais),
Lead Infrastructure & AI Platform and
[Alexander Schillemans](https://www.linkedin.com/in/alexander-schillemans/),
Platform Engineer.

**Products used:** [Plakar Control Plane](/solutions/control-plane/), Plakar
[PostgreSQL](/integrations/postgres/) integration,
[Scaleway Object Storage](https://www.scaleway.com/en/object-storage/) (HDS)

## The problem

Alan runs on AWS, in a setup that is already HDS-compliant, and manages all of
it as code. Its main PostgreSQL database holds member health data: about 20 TB
on disk, a single database with a few very large tables.

For Alan this was not a political question. It was an operational one: never
lose the ability to operate, change or leave. If member data only exists inside
one cloud, Alan's ability to run depends on a supplier it doesn't control. An
outage, a pricing change or a contract dispute would land directly on operations
and costs.

So Alan wanted a second copy that did not depend on AWS, held to the same HDS
standard as its AWS production, hosted in France, and always fresh enough to
restore from at any time.

Before Plakar, Alan relied on AWS's own backups. They work, but they live in the
same cloud as production. Getting a copy out with standard tools is costly at
this size: database replication sends every change uncompressed, and full dumps
grow storage with every snapshot.

## Why Plakar and Scaleway

Alan already used Scaleway, a leading European cloud provider. Scaleway Object
Storage is
[HDS-certified](https://www.scaleway.com/en/security-and-compliance/hds/) and
its HDS hosting stays in French data centers. Extending the contract to Object
Storage gave Alan a destination that met the compliance bar without a new vendor
process. It's S3-compatible, so Plakar writes it as a
[native store](/docs/control-plane/apps/stores/).

Plakar does the part between the two clouds:

- **[Deduplication at the source](/solutions/cost-efficiency/).** Data is split
  into chunks, deduplicated, compressed, then sent. Only new chunks leave AWS,
  so transfer and storage stay low and frequent snapshots stay affordable. At
  Alan, 30 days of daily backups of a 20 TB database take 5.4 TB on Scaleway.
- **[Encryption with Alan's keys](/legal/threat-model/).** Chunks are encrypted
  before they leave Alan's environment. Plakar runs entirely in Alan's
  infrastructure. Neither Plakar nor Scaleway can read the data. That also kept
  vendor due diligence short: Plakar never processes Alan's health data.
- **Verifiable backups.** Plakar checks store integrity on a schedule, so a
  damaged copy is caught before anyone needs it.

## Resilience as code, with every point of control held by Alan

Alan declares its infrastructure in Terraform. Its backups now
[work the same way](/solutions/resilience-as-code/), and Alan holds each
[point of control](/solutions/strategic-autonomy/):

- **The copy.** It lives on a second provider, in France, outside AWS.
- **The keys.** They never leave Alan. Neither Plakar nor Scaleway can read the
  data.
- **The definition.** Plakar Control Plane, its stores and its PostgreSQL
  sources are set up entirely with the
  [Plakar Terraform provider](/docs/control-plane/infrastructure-as-code/terraform/).
  A change to what gets backed up, or where it goes, gets the same review and
  history as the rest of Alan's infrastructure.
- **The schedule.** Backups run daily on Plakar Control Plane's scheduler,
  [declared in Terraform](/docs/control-plane/infrastructure-as-code/terraform/scheduling/)
  like everything else.
- **The operations.** Alan runs Plakar Control Plane itself, in its own AWS
  account: tests, upgrades and all.

No new lock-in either: the [Plakar engine is open source](/plakar-community/),
so Alan's backups stay readable and restorable with it, with or without Plakar
Control Plane.

## How it works

![How Alan keeps a recovery copy outside AWS: Plakar Control Plane, running in Alan's AWS account, dumps, deduplicates, compresses and encrypts PostgreSQL data, then sends only new encrypted chunks to Scaleway Object Storage in France.](how-it-works.png)

1. Plakar Control Plane runs in Alan's AWS account, deployed from the
   [AWS Marketplace image](/docs/control-plane/intro/installation/aws/) and
   configured with Terraform.
2. Alan's daily backup starts on Plakar Control Plane's scheduler, and a Plakar
   edge connects directly to the database.
3. The
   [Plakar PostgreSQL integration](/docs/control-plane/resources/database/postgres/)
   dumps the database and Plakar deduplicates, compresses and encrypts it.
4. Encrypted chunks land in a Plakar store on Scaleway Object Storage in France.

## The hard part

At 17 TB in one logical database, a single `pg_dump` stream was the bottleneck:
one Postgres backend reading one 8 KB page at a time, 8 to 12 MB/s on Aurora
clones. Alan's team shared the feedback. We started on a fix the same day and
shipped it eleven days later: directory-format dumps (`pg_dump -Fd`), one file
per table, up to 16 dumps in parallel, each feeding Plakar's concurrent workers.
In our tests on an Aurora clone the integration reached about 700 MB/s, limited
by how fast Aurora served the data. Alan runs it in production today, on
[Plakar edges](/docs/control-plane/edges/how-edges-work/): Control Plane
schedules each backup, and an edge next to the database does the work.

{{< customer-quote name="Pierrick Gicquelais" role="Lead Infrastructure & AI Platform, Alan" photo="img/general/pierrick-gicquelais.png" >}}
We hit a wall on our largest database, shared what we measured, and Plakar
shipped parallel dumps in under two weeks. That is the kind of partner we want
for the long term. {{< /customer-quote >}}

## Results

- **~20 TB main database protected**, with Alan's two largest databases in
  production since September 2026.
- **A recovery copy outside AWS, in France**, encrypted with keys only Alan
  holds.
- **A predictable cost line.** Storage and pricing follow deduplicated volume,
  so more snapshots barely move the bill, and only new chunks cross clouds.
- **An exit that exists before it's needed.** If AWS has a bad day, or the
  relationship changes, Alan's member data is already somewhere else, in a
  format Alan can read on its own.
- **30 daily backups in 5.4 TB.** Declared in Terraform and run by Plakar
  Control Plane's scheduler.

{{< customer-quote name="Pierrick Gicquelais" role="Lead Infrastructure & AI Platform, Alan" photo="img/general/pierrick-gicquelais.png" >}}
We manage everything as code, with AI across our development workflow, so we
wanted resilience orchestrated the same way, on our own schedule. Plakar's
deduplication lets us take as many snapshots as we want without the storage bill
climbing, and running on infrastructure and software we control has unlocked a
full compliance track for us with French providers. {{< /customer-quote >}}

## What's next

Alan is extending Plakar to more of its AWS resources and to the workloads it
now runs on Scaleway, and may bring in other providers over time.
