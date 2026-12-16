---
title:
  "Proxmox integration v1.1.0: native backup provider, streaming and real
  deduplication"
slug: "proxmox-integration-v1-1-0"
date: 2026-12-11T10:00:00+0100
authors:
  - "jcastets"
summary:
  "Plakar's Proxmox integration v1.1.0 is out. A new Proxmox VE backup provider
  shows progress in the Proxmox UI, backups are streamed instead of staged on
  disk, each disk is stored separately for much better deduplication, and a new
  inventory makes Proxmox VMs first-class resources in Plakar Control Plane."
categories:
  - announcement
  - release-notes
tags:
  - plakar
  - integration
  - proxmox
  - backup
featured-scope:
  - header
---

We released v1.1.0 of our Proxmox integration! This release introduces a new
Proxmox VE backup provider for Plakar, which must be installed on every node of
your cluster. **Without the provider, backups will fail. Install it on every
node before upgrading the integration.**

Most of the development work for this release was done by
[Gilles Dubois](https://github.com/gillesdubois) from
[FactorFX](https://www.factorfx.com/). We've worked closely together over the
past few months to find and fix the issues of the previous version, and I'm
excited to share the result.

This release:

- integrates fully with Proxmox, so you can follow backup progress directly in
  the Proxmox interface;
- significantly improves deduplication, reducing storage and network usage;
- streams the data instead of writing it to a temporary directory first,
  reducing local disk usage and speeding up backups;
- removes the `-pool` and `-all` options: each backup now targets one VMID, and
  each VM gets its own snapshot;
- provides an inventory, so your Proxmox VMs show up as resources in Plakar
  Control Plane.

## Installation and quick start

The first step is to install the Proxmox VE backup provider.

Connect to **each node** of your Proxmox cluster and add our package repository:

```bash
apt-get update
apt-get install -y curl gnupg2
curl -fsSL https://plakar.io/dist/keys/plakar-packages.gpg | gpg --dearmor -o /usr/share/keyrings/plakar.gpg
echo "deb [signed-by=/usr/share/keyrings/plakar.gpg] https://plakar.io/dist/repos/deb/ stable main" | tee /etc/apt/sources.list.d/plakar.list
apt-get update
```

Then install the provider:

```bash
apt-get install plakar-pve-provider
```

Once the provider is installed on **all the nodes**, declare the storage
**once**: the storage configuration is shared across the cluster:

```bash
pvesm add plakar plakar --content backup
```

The next steps depend on whether you use the Plakar CLI or Plakar Control Plane.

{{< tabs >}}

{{< tab label="Plakar Control Plane" >}}

1. Upgrade the integration from the "Integrations" menu.
2. Configure the new Proxmox inventory (see below).
3. In the web UI, configure the source connector on the resource (the VM) you
   want to back up.

{{< /tab >}}

{{< tab label="Plakar CLI" >}}

Upgrade the integration:

```bash
plakar pkg add -u proxmox
```

Then use it as before, giving the VMID of the VM to back up:

```bash
plakar source add myproxmox \
  proxmox+backup://hostname \
  mode=remote \
  conn_method=password \
  conn_username=root \
  conn_password=xxx
plakar at <mystore> backup -o vmid=xxx @myproxmox
```

_Check the [documentation](../../docs/community/main/integrations/proxmox.md)
for the full list of settings._

{{< /tab >}}

{{< /tabs >}}

## A native Proxmox backup provider

Plakar is now a first-class backup provider for Proxmox VE. Backups started by
Plakar show up in the Proxmox UI like any other backup job: you can follow their
status there, and cancel one directly from the interface.

This is why the provider package has to be installed on each node of the
cluster: Proxmox calls it whenever a backup to the `plakar` storage runs.

![Screenshot: a Plakar backup task in the Proxmox UI](./proxmox_plakar_storage.png)

## Direct streaming

The previous version of the integration called `vzdump`, wrote the backup to
local disk on the Proxmox node, uploaded it to the store, and cleaned up
afterwards.

It worked, but it was slow. For a long time you had no visibility on progress,
and the node needed enough free disk space to hold the full backup.

Now the backup is streamed straight into Plakar. As soon as it starts, you get a
real-time view of its progress in the UI.

<video controls autoplay loop muted playsinline width="100%">
  <source src="backup.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

## A new snapshot layout

In Plakar, an importer walks a data source and hands a list of files to
[Kloset](https://github.com/PlakarKorp/kloset), which takes care of chunking,
deduplication, compression and encryption. Which files the importer produces is
up to each integration.

The previous Proxmox integration called `vzdump`, which produces a single `.vma`
file containing all the disks of the virtual machine. With every disk in one
file, there was no easy way to handle them individually, for example to restore
only one disk.

Worse, `.vma` files are not reproducible. They are written by parallel workers,
so two backups of the same, unchanged disk produce completely different files,
and deduplication barely works. Below are two consecutive backups of an
unchanged VM with the previous integration: out of about 6,500 chunks per
backup, only 13 are shared.

![Chunk map of two consecutive backups with the previous integration: almost every chunk is unique](./shared_chunks_previous_version.png)

The integration now produces one `.raw` file per disk, read in a predictable
order. Two backups of an unchanged disk yield the same file, and deduplication
does its job: the same test with the new integration shares all 9,508 chunks.

![Chunk map of two consecutive backups with the new integration: every chunk is shared](./shared_chunks_new_version.png)

Restore still accepts the old snapshots, so backups made with the previous
version remain restorable, while new backups benefit from the new layout.

## One VM, one snapshot

With the previous version, the recommended way to back up Proxmox was already to
give the VMID to back up. Two more options existed, `pool` and `all`, to back up
a whole pool or the whole cluster into a single snapshot.

It worked, but it made the integration more complex than it should be: it had to
handle several cases, especially on restore, depending on whether the snapshot
held one VM, a pool, or a whole cluster.

More importantly, Plakar snapshots are immutable: once created, they can't be
modified. That's a nice property, but it makes it easy to shoot yourself in the
foot if your whole cluster sits in a single snapshot. How do you apply a
different retention to each VM? You can't. You either delete the whole snapshot
or keep it.

So the new integration only backs up one VM per snapshot.

![Snapshot of a single VM: a manifest.json and one .raw file per disk](./snapshot_layout.png)

## A Proxmox inventory for Plakar Control Plane

Removing the ability to back up a whole pool or cluster without offering a
replacement wouldn't be fair. That's why we built the Proxmox inventory for
Plakar Control Plane.

![Adding a Proxmox inventory in Plakar Control Plane: an API URL and an API token](./proxmox_inventory_new.png)

The inventory lists all the VMs of your Proxmox environment. Backing up a VM is
a matter of selecting it in the inventory. With policies, you can back up every
VM of the inventory automatically: when a new VM appears, it is included without
any extra step.

![A Proxmox inventory in Plakar Control Plane listing the VMs and containers of the cluster](./proxmox_inventory_list.png)

## What's next

The second backup of a Proxmox VM benefits from Plakar's deduplication: only the
new data is stored and sent over the network. But Plakar still has to read the
whole disk image.

For many workloads this isn't a problem, and it's actually a nice property:
every snapshot is fully self-contained and fast to restore.

For larger workloads, reading the whole disk can become the bottleneck. That's
why we've started working on QEMU dirty bitmaps (known as CBT, Changed Block
Tracking, on VMware), so Plakar only reads the blocks that changed since the
last backup.

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart TD
  full["Full backup<br/>Plakar reads every block"]
  writes["The VM writes to blocks<br />2 and 5"]
  bitmap["QEMU flags blocks<br />2 and 5<br/>in the dirty bitmap"]
  incr["Incremental backup<br/>Plakar reads blocks<br />2 and 5 only"]
  reset["The bitmap is cleared"]
  full --> writes --> bitmap --> incr --> reset
  reset -. "next writes" .-> writes
{{< /mermaid >}}
<!-- prettier-ignore-end -->

Backups get much faster, but as always with software, it's a trade-off: on
restore, the full disk image has to be rebuilt from the changed blocks, which
can be slower than restoring a full snapshot. We'll very likely recommend taking
a full snapshot from time to time and using dirty bitmaps for the incremental
backups in between.

## Conclusion

I can't thank Gilles Dubois enough for all the hard work that went into this
release.

The Proxmox integration has never been this seamless, especially with Plakar
Control Plane. And there's one thing I really like about Plakar: you don't need
to be a Proxmox expert to back up your VMs. Backing up Proxmox works exactly
like backing up your databases, your S3 buckets or your cloud instances. Five
clicks in the UI, and your VMs are protected, without having to care about the
complexity described above.

As always, we're happy to get your feedback on
[Discord](https://discord.gg/uuegtnF2Q5). Join us, give us a star on
[GitHub](https://github.com/PlakarKorp/plakar), and stay tuned!
