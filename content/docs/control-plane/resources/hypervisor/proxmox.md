---
title: "Proxmox"
date: "2026-08-19T00:00:00Z"
weight: 1
summary: "How to configure a Proxmox resource in Plakar Control Plane."
---

# Proxmox

Proxmox resources represent the virtual machines (QEMU) and containers (LXC)
running on Proxmox VE. Plakar Control Plane backs up one guest per restore point
and restores it to a Proxmox node.

Virtual machines are backed up through the Plakar Proxmox VE backup provider.
Proxmox runs the backup as a regular `vzdump` task, so its progress shows in the
Proxmox interface. Plakar streams each disk from Proxmox straight into the
restore point, as a raw image. Two backups of an unchanged disk produce the same
data, so Plakar deduplicates them. Containers are backed up by `vzdump`, whose
output Plakar streams into the restore point.

Restores upload the disks or the container archive to the node and hand them to
the native Proxmox tools, `qmrestore` for virtual machines and `pct restore` for
containers.

The consistency of a backup is determined by `vzdump` and the backup mode it
runs with. See the
[Proxmox backup documentation](https://pve.proxmox.com/wiki/Backup_and_Restore)
for details.

## Requirements

Backing up a virtual machine requires Proxmox VE 8.4 or later, and the
`plakar-pve-provider` package installed on every node of the cluster. Without
the provider, backups of virtual machines fail. On each node, add the Plakar
package repository and install the provider:

```bash
apt-get update
apt-get install -y curl gnupg2
curl -fsSL https://plakar.io/dist/keys/plakar-packages.gpg | gpg --dearmor -o /usr/share/keyrings/plakar.gpg
echo "deb [signed-by=/usr/share/keyrings/plakar.gpg] https://plakar.io/dist/repos/deb/ stable main" | tee /etc/apt/sources.list.d/plakar.list
apt-get update
apt-get install plakar-pve-provider
```

Then declare the `plakar` storage once, on any node. Proxmox shares the storage
configuration across the cluster:

```bash
pvesm add plakar plakar --content backup
```

## Inventory Management

Guests are discovered by the
[Proxmox inventory](../../inventories/managed/proxmox), which connects to the
Proxmox API and lists the virtual machines and containers of a host or cluster.
Each guest becomes a resource. Its endpoint is the IP address of the node it
runs on, and its **VMID** and **Node** are filled in when you set up a source
app. **Mode** and the connection settings remain to be set.

You can also register a guest in a
[self-managed inventory](../../inventories/self-managed), with `Hypervisor` as
the class and `Proxmox` as the subclass. Use the hostname or IP address of the
node the guest runs on as the endpoint, and set **VMID** in the source app. See
the [resources documentation](../../resources) for how to set up resources on a
self-managed inventory.

## Operating modes

A backup or restore of a guest runs on the node that hosts it. The **Mode**
setting of the app decides where Plakar runs.

In local mode, a [Plakar edge](../../edges) installed on the Proxmox node runs
the operation as `root`, and calls `vzdump` or the restore tools directly:

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR
  subgraph Proxmox["Proxmox node"]
    Edge["Plakar edge"]
    Tools["vzdump<br/>qmrestore / pct restore"]
    Edge --> Tools
  end
{{< /mermaid >}}
<!-- prettier-ignore-end -->

In remote mode, Plakar Control Plane, or an edge on another machine, connects to
the node over SSH as `root`. A single deployment can then back up several nodes.
It must reach the node IP, and the node must leave `AllowStreamLocalForwarding`
at its OpenSSH default:

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR
  Plakar["Plakar Control Plane<br/>or edge"]
  subgraph Proxmox["Proxmox node"]
    Tools["vzdump<br/>qmrestore / pct restore"]
  end
  Plakar -->|"SSH"| Tools
{{< /mermaid >}}
<!-- prettier-ignore-end -->

## Backup and restore flows

### Backup flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart TD
  subgraph Proxmox["Proxmox node"]
    Vzdump["vzdump"]
    Provider["plakar-pve-provider"]
    Guest["Virtual machine or container"]
  end

  subgraph Plakar["Plakar"]
    Source["Proxmox<br/>Source app"]
    Backup["Backup process<br/>Encrypt & deduplicate"]
  end

  Store["Kloset Store"]

  Source -->|"run vzdump"| Vzdump
  Vzdump --> Guest
  Vzdump --> Provider
  Provider -->|"stream disks"| Source
  Source --> Backup
  Backup --> Store
{{< /mermaid >}}
<!-- prettier-ignore-end -->

### Restore flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart TD
  Store["Kloset Store"]

  subgraph Plakar["Plakar"]
    Destination["Proxmox<br/>Destination app"]
    Restore["Restore process"]
  end

  subgraph Proxmox["Proxmox node"]
    Dump["Dump directory"]
    Tools["qmrestore / pct restore"]
    VM["Restored virtual machine or container"]
  end

  Store --> Restore
  Destination --> Restore
  Restore -->|"upload disks"| Dump
  Destination -->|"run restore"| Tools
  Dump --> Tools
  Tools --> VM
{{< /mermaid >}}
<!-- prettier-ignore-end -->

## Shared configuration

The following settings are available when configuring both source and
destination apps.

- **Mode**: Required. `local` or `remote`, see
  [operating modes](#operating-modes). The `Conn` and `SSH` settings below only
  apply in remote mode.
- **Conn Method**: The SSH authentication method, password or identity.
- **Conn Username**: The SSH username. It must be `root`.
- **Conn Password**: The password used when **Conn Method** is set to password
  authentication.
- **Conn Identity Key**: The content of the SSH private key used when **Conn
  Method** is set to identity authentication.
- **SSH Retry Count**: The number of retries when an SSH channel fails to open.
  Defaults to `3`. `0` disables retries.
- **SSH Retry Delay**: The delay between SSH retries, as a Go duration. Defaults
  to `2s`.

## Source configuration

The following extra settings are available when configuring a source app.

- **VMID**: Required. The ID of the virtual machine or container to back up.
- **Node**: The Proxmox node name. The backup fails if the connected host is
  another node.
- **Backup Mode**: The `vzdump` backup behaviour, `snapshot`, `suspend` or
  `stop`. Defaults to `snapshot`. `stop` stops the guest during the backup.
- **Fleecing Storage**: The Proxmox storage for the fleecing image of virtual
  machines, such as `local-lvm`. Proxmox requires fleecing for backups that go
  through a provider. While the backup runs, Proxmox copies to the fleecing
  image the blocks the guest overwrites. Defaults to the setting of
  `/etc/vzdump.conf`, else the storage of the boot disk. Prefer a thin storage
  that supports discard, which keeps the image small.

## Destination configuration

The following extra settings are available when configuring a destination app.

A restore refuses to overwrite an existing guest with the same VMID, unless
**Force VM Restore** is enabled.

- **Newid**: The VMID the guest is restored as. Use it to restore alongside an
  existing guest rather than over it.
- **Unique**: Gives the restored guest new MAC addresses, and a new SMBIOS UUID
  for virtual machines. Enabled by default when **Newid** is set. Enable it when
  the original guest still runs on the same network.
- **Storage**: The Proxmox storage for **all** the restored disks. Defaults to
  the storage of the boot disk, or of `rootfs` for a container.
- **Pool**: The pool the restored guest is assigned to. It must exist. Defaults
  to the original pool, or no pool if it no longer exists.
- **Start On Restore**: Starts the guest once the restore completes.
- **Force VM Restore**: Replaces an existing guest with the same VMID. The
  restore stops the guest, then **destroys its disks and configuration**.
  Everything written since the backup is lost.
- **Dump Dir**: The directory on the node where the disks and archives are
  uploaded before the restore. Defaults to `/var/lib/vz/dump`. It needs room for
  the data of all the disks of a virtual machine, or the whole archive of a
  container. Plakar removes the files once the restore ends.
- **VMID**: Selects the guest to restore from a restore point taken before
  v1.1.0 of the integration, which could hold several guests.
