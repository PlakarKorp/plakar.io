---
title: "Proxmox"
date: "2026-03-30T00:00:00Z"
weight: 12
summary:
  "Back up and restore Proxmox virtual machines and containers with Plakar."
aliases:
  - /docs/v1.1.0/integrations/proxmox/
---

# Proxmox

The Proxmox integration backs up Proxmox VE virtual machines (QEMU) and
containers (LXC) into a Kloset store, one guest per snapshot, and restores them
to a Proxmox node.

Virtual machines are backed up through the Plakar Proxmox VE backup provider,
which must be installed on every node. Proxmox runs the backup as a regular
`vzdump` task, so you can follow its progress and cancel it from the Proxmox
interface. Plakar streams each disk from Proxmox straight into the snapshot, as
a raw image. Two backups of an unchanged disk produce the same data, so Plakar
deduplicates them.

Containers are backed up by `vzdump`, whose output Plakar streams into the
snapshot.

The integration includes two connectors:

| Connector type            | Description                                               |
| ------------------------- | --------------------------------------------------------- |
| **Source connector**      | Back up a VM or a container into a Kloset store.          |
| **Destination connector** | Restore a snapshot from a Kloset store to a Proxmox node. |

**Requirements**

- Proxmox VE 8.4 or later to back up virtual machines.
- The Plakar Proxmox VE backup provider installed on every node, and the
  `plakar` storage declared in the cluster. See
  [Installing the backup provider](#installing-the-backup-provider).
- In remote mode, SSH access to the node as `root`, with
  `AllowStreamLocalForwarding` left at its OpenSSH default.
- In local mode, Plakar running as `root` on the node.
- Plakar v1.1.0 or later.

**Typical use cases**

- Encrypted, deduplicated backups of Proxmox VMs and containers.
- Cross-cluster VM migration and restore.
- Long-term archiving to object storage (S3, Scaleway, OVH, Exoscale).
- Centralized backup of multiple hypervisors from a single Plakar instance.

## Installation

The integration has two parts: the backup provider, installed on the Proxmox
nodes, and the Plakar package, installed where Plakar runs.

### Installing the backup provider

> [!WARNING] Without the provider, backups of virtual machines fail.
>
> Install it on every node before you install or upgrade the Plakar package.

On **each node** of the cluster, add the Plakar package repository and install
the provider:

```bash
$ apt-get update
$ apt-get install -y curl gnupg2
$ curl -fsSL https://plakar.io/dist/keys/plakar-packages.gpg | gpg --dearmor -o /usr/share/keyrings/plakar.gpg
$ echo "deb [signed-by=/usr/share/keyrings/plakar.gpg] https://plakar.io/dist/repos/deb/ stable main" | tee /etc/apt/sources.list.d/plakar.list
$ apt-get update
$ apt-get install plakar-pve-provider
```

Once the provider is installed on all the nodes, declare the `plakar` storage.
Proxmox shares the storage configuration across the cluster, so run this command
once, on any node:

```bash
$ pvesm add plakar plakar --content backup
```

The storage holds no data. Plakar handles listing, retention and restore.

### Installing the Plakar package

{{< tabs >}}

{{< tab label="Pre-built package" >}}

Pre-compiled packages are available for common platforms and provide the
simplest installation method.

> [!NOTE]+ Logging In
>
> Pre-built packages require Plakar authentication. See
> [Logging in to Plakar](../../guides/logging-in-to-plakar) for details.

Install the Proxmox package:

```bash
$ plakar pkg add proxmox
```

To upgrade an existing installation:

```bash
$ plakar pkg add -u proxmox
```

Verify installation:

```bash
$ plakar pkg show
```

{{< /tab >}}

{{< tab label="Building from source" >}}

Source builds are useful when pre-built packages are unavailable or when
customization is required.

**Prerequisites:**

- Go toolchain compatible with your **Plakar** version

Build the package:

```bash
$ plakar pkg build proxmox
```

A package archive will be created in the current directory (e.g.,
`proxmox_v1.1.0_darwin_arm64.ptar`).

Install the package:

```bash
$ plakar pkg add -allow-unsigned ./proxmox_v1.1.0_darwin_arm64.ptar
```

Verify installation:

```bash
$ plakar pkg show
```

{{< /tab >}}

{{< /tabs >}}

To list, upgrade, or remove the package, see
[managing packages guide](../../guides/managing-packages/).

## Operating modes

The integration supports two operating modes, selected with the `mode` option
when configuring a source or destination.

In **local mode**, Plakar runs directly on the Proxmox node:

```
Proxmox node
 ├ plakar-pve-provider
 └ plakar
```

In **remote mode**, Plakar runs on a separate machine and connects to the
Proxmox node over SSH. A single Plakar instance can then back up multiple
hypervisors:

```
Backup server
     │
     │ SSH
     ▼
Proxmox node
     └ plakar-pve-provider
```

A source backs up the guests of the node it connects to. In a cluster, configure
one source per node.

## Configuration

To back up a virtual machine, the source connector starts a `vzdump` task that
targets the `plakar` storage. The provider exposes each disk to Plakar, which
reads it and stores it as one raw image. To back up a container, the source
connector runs `vzdump` and streams its output into the snapshot.

The destination connector uploads the disk images or the container archive to
the node and restores them with the native Proxmox tools: `qmrestore` for
virtual machines and `pct restore` for containers.

#### Backup flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR

subgraph Source["Proxmox Node"]
  Vzdump["vzdump"]
  Provider["plakar-pve-provider"]
end

Plakar["Plakar"]

Transform["Encrypt & deduplicate"]

Store["Kloset Store"]

Vzdump --> Provider -->|"Stream disks"| Plakar --> Transform --> Store
{{< /mermaid >}}
<!-- prettier-ignore-end -->

#### Restore flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR

Store["Kloset Store"]

Plakar["Plakar"]

Transform["Decrypt & reconstruct"]

Via["Upload disks<br/>to the node"]

subgraph Destination["Proxmox Node"]
  Restore["qmrestore / pct restore"]
end

Store --> Plakar --> Transform --> Via --> Restore
{{< /mermaid >}}
<!-- prettier-ignore-end -->

### Shared configuration

The following options apply to both source and destination connectors.

| Option               | Required     | Description                                                                                              |
| -------------------- | ------------ | -------------------------------------------------------------------------------------------------------- |
| `location`           | Yes          | Proxmox node address. Format: `proxmox+backup://<host>`                                                  |
| `mode`               | Yes          | Operating mode. `local` or `remote`.                                                                     |
| `conn_username`      | Yes (remote) | SSH username on the Proxmox node. Must be `root`.                                                        |
| `conn_method`        | Yes (remote) | Authentication method. `password` or `identity` for key-based auth.                                      |
| `conn_password`      | No           | SSH password. Required when `conn_method=password`.                                                      |
| `conn_identity_file` | No           | Path to the SSH private key. With `conn_method=identity`, set either this option or `conn_identity_key`. |
| `conn_identity_key`  | No           | Content of the SSH private key, instead of `conn_identity_file`.                                         |
| `ssh_retry_count`    | No           | Retries when an SSH channel fails to open, in remote mode. Defaults to `3`. `0` disables retries.        |
| `ssh_retry_delay`    | No           | Delay between SSH retries, as a Go duration. Defaults to `2s`.                                           |

### Source configuration

| Option             | Required | Description                                                                                                                                                             |
| ------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vmid`             | Yes      | ID of the VM or container to back up. Each snapshot holds one guest.                                                                                                    |
| `backup_mode`      | No       | `vzdump` mode: `snapshot`, `suspend` or `stop`. Defaults to `snapshot`. `stop` stops the guest during the backup.                                                       |
| `fleecing_storage` | No       | Proxmox storage for the fleecing image of virtual machines, such as `local-lvm`. Defaults to the setting of `/etc/vzdump.conf`, else the storage of the VM's boot disk. |
| `node`             | No       | Name of the Proxmox node. The backup fails if the connected host is another node.                                                                                       |

Proxmox requires fleecing for backups that go through a provider. While the
backup runs, Proxmox copies to the fleecing image the blocks the guest
overwrites. Prefer a thin storage that supports discard: Plakar then discards
the blocks it has read, which keeps the image small.

The `pool` and `all` options of earlier versions are removed. The source
connector ignores them with a warning.

### Destination configuration

| Option             | Required | Description                                                                                                                                                                          |
| ------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `newid`            | No       | VMID to restore the guest as. Defaults to the VMID in the snapshot.                                                                                                                  |
| `unique`           | No       | Gives the guest new MAC addresses, and a new SMBIOS UUID for VMs. Defaults to `true` with `newid`, `false` otherwise. Set it when the original guest still runs on the same network. |
| `storage`          | No       | Proxmox storage for **all** the disks. Defaults to the storage of the boot disk (VM) or of `rootfs` (container). A VM whose disks were on several storages comes back on one.        |
| `pool`             | No       | Pool to put the guest in. It must exist. Defaults to the original pool, or no pool if it no longer exists.                                                                           |
| `start_on_restore` | No       | Starts the guest once restored. Defaults to `false`.                                                                                                                                 |
| `force_vm_restore` | No       | Replaces an existing guest with the same VMID. Defaults to `false`.                                                                                                                  |
| `dump_dir`         | No       | Directory on the node where Plakar uploads the disks and archives before the restore. Defaults to `/var/lib/vz/dump`. Plakar removes the files afterwards.                           |
| `vmid`             | No       | Guest to restore from a snapshot made with the old layout. Ignored for other snapshots.                                                                                              |

The destination connector refuses to restore onto a VMID that already exists on
the node, unless `force_vm_restore=true`.

> [!WARNING] `force_vm_restore=true` destroys the target guest.
>
> It stops the guest, then **destroys its disks and configuration** and replaces
> them with the backup. Everything written since the backup is lost. Combined
> with `newid`, it destroys whatever guest owns that VMID.

### Example

Register a Proxmox source:

```bash
$ plakar source add myProxmox proxmox+backup://10.0.0.10 \
  mode=remote \
  conn_username=root \
  conn_identity_file=/path/to/key \
  conn_method=identity
```

Back up a virtual machine or a container by ID:

```bash
$ plakar backup -o vmid=101 @myProxmox
```

To back up several guests, run one backup per guest.

Register a Proxmox destination:

```bash
$ plakar destination add myProxmox \
  proxmox+backup://10.0.0.10 \
  mode=remote \
  conn_username=root \
  conn_identity_file=/path/to/key \
  conn_method=identity
```

Restore the guest of a snapshot:

```bash
$ plakar restore -to @myProxmox <snapshot_id>
```

Restore a copy under another VMID while the original still runs:

```bash
$ plakar restore -o newid=201 -o storage=local-lvm -to @myProxmox <snapshot_id>
```

## Snapshot layout

A snapshot holds one guest. For a virtual machine:

```
/manifest.json        VM configuration, firewall, pool and disk sizes
/vm-<device>.raw      one raw image per disk, e.g. vm-drive-scsi0.raw
```

For a container:

```
/vzdump-lxc-<vmid>-<time>.tar            container archive
/vzdump-lxc-<vmid>-<time>.tar_lxc.conf   its configuration
/vzdump-lxc-<vmid>-<time>.tar_pool.conf  its pool, if any
```

Snapshots made with versions before v1.1.0 stored a single `.vma` archive per VM
under `/qemu/<vmid>_<name>/` or `/lxc/<vmid>_<name>/`, and could hold several
guests. The destination connector still restores them. Select the guest with
`-o vmid=<id>`:

```bash
$ plakar restore -o vmid=101 -to @myProxmox <snapshot_id>
```

## Limitations and scope

Each backup reads the whole disk of a virtual machine. Deduplication limits what
Plakar stores and sends to the data that changed, but not what it reads.

Plakar relies on `vzdump` for consistency. For live machines, `vzdump` uses the
QEMU guest agent or suspend-resume, depending on `backup_mode`. Refer to the
[Proxmox vzdump documentation](https://pve.proxmox.com/wiki/Backup_and_Restore)
for details on consistency modes.

## See also

- [Proxmox VE Backup and Restore](https://pve.proxmox.com/wiki/Backup_and_Restore)
- [Plakar Proxmox VE backup provider](https://github.com/gillesdubois/plakar-pve-provider)
- [Proxmox integration v1.1.0: native backup provider, streaming and real deduplication](/posts/2026-12-11/proxmox-integration-v1-1-0/)
- [Backing up Proxmox with Plakar: a third-party integration built in a few days](/posts/2026-03-16/backing-up-proxmox-with-plakar-a-third-party-integration-built-in-a-few-days/)
