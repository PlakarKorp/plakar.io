---
title: "VMware Compute"
date: "2026-07-17T00:00:00Z"
weight: 2
summary: "How to configure a VMware compute resource in Plakar Control Plane."
aliases:
  - /docs/control-plane/guides/vmware/nbd-server-setup/
---

# VMware Compute

VMware Compute resources represent virtual machines managed by VMware vSphere,
backed up and restored through the `vmware` protocol of the VMware integration.
Plakar connects to vCenter through the vSphere API to drive each operation, and
transfers virtual machine disks directly from vSphere without requiring any
additional infrastructure.

## Inventory Management

Virtual machines are discovered by the
[VMware inventory](../../inventories/managed/vmware), which connects to a
vCenter Server and loads its compute instances each time it synchronizes.
Resources in a VMware inventory are managed by the inventory and cannot be
created or deleted manually.

## 1. `vmware` protocol

The `vmware` protocol backs up a virtual machine from vSphere and restores it to
vSphere.

### Backup and restore

A backup takes a temporary vSphere snapshot of the virtual machine and reads its
disks from that snapshot, so the virtual machine keeps running during the
backup. Alongside the disks, it stores the configuration needed to recreate the
virtual machine. The snapshot is removed once the backup completes.

A restore replaces the disks of the virtual machine the destination app points
at with the disks from the restore point, which must have been taken from that
same virtual machine. A running virtual machine is shut down before the swap and
started again afterwards. The disks it had before the restore are deleted.

A restore as a new virtual machine creates it from the configuration and disks
stored in the restore point, and leaves it powered off. It adds a suffix to the
original name if that name is in use. The restore fails if a folder with the new
name already exists on the datastore. Each disk is allocated as thin,
lazy-zeroed thick or eager-zeroed thick, as recorded in the restore point, and
as thin when the restore point does not record it.

> [!NOTE]
>
> Restoring onto the existing virtual machine is currently the only restore mode
> available in Plakar Control Plane. This is a limitation of the Plakar Control
> Plane interface only. The VMware integration itself can already restore a
> backup as a new virtual machine, and convert it with the
> [`vmware+v2v`](#2-vmwarev2v-protocol),
> [`vmware+openstack`](#3-vmwareopenstack-protocol) and
> [`vmware+scaleway`](#4-vmwarescaleway-protocol) protocols. Until the interface
> supports them, these restore modes are available through the
> [community integration](/docs/community/main/integrations/vmware/).

#### Backup flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart TD
  subgraph VMware["VMware vSphere"]
    VCenter["vCenter / ESXi"]
    VM["Virtual Machine"]
  end

  subgraph Plakar["Plakar Control Plane"]
    Source["VMware Compute<br/>Source app"]
    Backup["Backup process<br/>Encrypt & deduplicate"]
  end

  Store["Kloset Store"]

  Source -->|"vSphere API over HTTPS"| VCenter
  VCenter --> VM
  VM -->|"Disk data: hotadd, nbd or nfchttp"| Source
  Source --> Backup
  Backup --> Store
{{< /mermaid >}}
<!-- prettier-ignore-end -->

#### Restore flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart TD
  Store["Kloset Store"]

  subgraph Plakar["Plakar Control Plane"]
    Destination["VMware Compute<br/>Destination app"]
    Restore["Restore process"]
  end

  subgraph VMware["VMware vSphere"]
    VCenter["vCenter / ESXi"]
    VM["Restored Virtual Machine"]
  end

  Store --> Restore
  Destination --> Restore

  Restore -->|"disk data transfer"| Destination
  Destination -->|"vSphere API over HTTPS"| VCenter
  VCenter --> VM
{{< /mermaid >}}
<!-- prettier-ignore-end -->

### Transport modes

A source app transfers disks in one of three modes, and the mode decides the
format the disks are stored in.

| Mode      | Disk format           | Transfer                                                |
| --------- | --------------------- | ------------------------------------------------------- |
| `hotadd`  | Raw disk contents     | Attached to the machine running the job and read there. |
| `nbd`     | Raw disk contents     | Streamed over the ESXi NFC socket.                      |
| `nfchttp` | Stream-optimized VMDK | Downloaded over vCenter HTTP NFC.                       |

The default, `auto`, uses `hotadd` when the task runs on an edge set up as
described in
[Running VMware tasks on an edge](#running-vmware-tasks-on-an-edge), and `nbd`
otherwise. Selecting `hotadd` makes the backup fail instead of falling back to
`nbd`. Restores use `hotadd` under the same conditions, and `nbd` otherwise.

### Running VMware tasks on an edge

`nbd` and `nfchttp` work wherever a VMware task runs. To use `hotadd`, tasks
must run on an [edge](../../../edges) that can attach the disks of the virtual
machines to itself and read them as local block devices. This keeps disk data
off the network.

Set up the edge hosts of an edge pool as follows:

- Each edge runs in a virtual machine managed by the same vCenter Server.
- The user running the edge is in the `disk` group, so it can read block
  devices.
- That virtual machine has a SCSI controller with empty slots. Hot-add attaches
  the disks being transferred to these slots, so add empty slots to it before
  using `hotadd`.
- The vSphere account has the `VirtualMachine.Config.AddRemoveDevice` privilege
  on that virtual machine.

Then assign the VMware resources to that pool, so their tasks run on those
edges. See [selecting an edge](../../../edges/running-tasks#selecting-an-edge).

An edge cannot back up its own virtual machine over `hotadd`. With `auto`, that
backup uses `nbd`.

### Shared configuration

The following settings are available when configuring both source and
destination apps.

- **vSphere Server**: Required. The hostname or IP address of the vCenter Server
  or ESXi host.
- **vSphere Datacenter**: Required. The vSphere datacenter that holds the
  virtual machine.
- **vSphere Username**: Required. The username used to authenticate with the
  vCenter Server or ESXi host.
- **vSphere Password**: Required. The password for the vSphere account.
- **vSphere TLS CA Bundle**: The CA certificate bundle used to verify the
  vCenter Server or ESXi TLS certificate.
- **vSphere TLS Skip Verify**: Skip TLS certificate verification when connecting
  to the vCenter Server or ESXi host. Defaults to `false`.

> [!WARNING]+ TLS Certificate Verification
>
> Enabling **vSphere TLS Skip Verify** disables verification of the vCenter
> Server or ESXi certificate, leaving the connection open to man-in-the-middle
> attacks. An attacker in that position can capture the vSphere credentials and
> read or alter virtual machine disks in transit. Prefer setting **vSphere TLS
> CA Bundle** for self-signed certificates. The same applies to **NSX Skip
> Verify** for the NSX manager. Never skip verification in production.

### Source configuration

The following extra settings are available when configuring a source app.

- **Transport Mode**: How disks are transferred and stored, one of `auto`,
  `hotadd`, `nbd` or `nfchttp`. Defaults to `auto`. See
  [Transport modes](#transport-modes).
- **NSX URL**: The NSX manager endpoint address.
- **NSX Username**: The username used to authenticate with the NSX manager.
  Defaults to **vSphere Username** when omitted.
- **NSX Password**: The password for the NSX account. Defaults to **vSphere
  Password** when omitted.
- **NSX Skip Verify**: Skip TLS certificate verification when connecting to the
  NSX manager. Defaults to **vSphere TLS Skip Verify** when omitted.

> [!NOTE]
>
> NSX configuration is backed up only when **NSX URL** is set. Plakar Control
> Plane does not restore NSX configurations.

### Destination configuration

The following extra settings are available when configuring a destination app.

- **Network Adapter Restore Mode**: How network adapters on the restored virtual
  machine are handled. One of `preserve`, `disconnected` or `remove`. Defaults
  to `preserve`.
- **Network Recovery Port Group**: A compatible recovery or quarantine port
  group. Required when Network Adapter Restore Mode is `disconnected`.

> [!NOTE]
>
> **Network Adapter Restore Mode** and **Network Recovery Port Group** only
> apply to a restore as a new virtual machine. They are not used by a restore
> onto the existing virtual machine.

## 2. `vmware+v2v` protocol

The `vmware+v2v` protocol restores a VMware backup as QCOW2 disk images that run
on KVM. The edge running the restore writes the disks and configuration of the
virtual machine to **V2v Workdir**, then converts them with virt-v2v. The
converted images stay in **V2v Workdir** after the restore.

The conversion runs with the virt-v2v installed on the edge executing the
restore, which also needs KVM. See
[Setting up a virt-v2v edge](../../../guides/vmware/virt-v2v-edge).

#### Restore flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart TD
  Store["Kloset Store"]

  subgraph Edge["Edge"]
    Restore["Restore process"]
    Workdir["V2v Workdir"]
    V2V["virt-v2v"]
    Images["QCOW2 images"]
  end

  Store --> Restore
  Restore -->|"disks and configuration"| Workdir
  Workdir --> V2V
  V2V --> Images
{{< /mermaid >}}
<!-- prettier-ignore-end -->

### Destination configuration

The following settings are available on a destination app using this protocol.

- **V2v Workdir**: The directory on the edge that holds the staged virtual
  machine and the converted images.
- **V2v Block Driver**: `virtio-blk` or `virtio-scsi`, the disk bus of the
  converted virtual machine. Leave it unset to use the virt-v2v default.
- **V2v Verbose**: Add virt-v2v tracing to the task output. Defaults to `false`.

## 3. `vmware+openstack` protocol

The `vmware+openstack` protocol converts a VMware backup as `vmware+v2v` does,
then creates an OpenStack server from it. Each converted disk becomes a volume.
The server is named after the virtual machine and boots from the volume of the
first disk, and the other volumes are attached to it.

#### Restore flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart TD
  Store["Kloset Store"]

  subgraph Edge["Edge"]
    Restore["Restore process"]
    V2V["virt-v2v"]
  end

  subgraph OpenStack["OpenStack Project"]
    Images["Temporary images"]
    Volumes["New volumes"]
    Server["New server"]
  end

  Store --> Restore
  Restore --> V2V
  V2V -->|"converted disks"| Images
  Images --> Volumes
  Volumes --> Server
{{< /mermaid >}}
<!-- prettier-ignore-end -->

### Destination configuration

A destination app using this protocol accepts the **V2v** settings of
[`vmware+v2v`](#2-vmwarev2v-protocol), and the following settings.

- **Openstack Auth Url**: Required. The Keystone authentication URL.
- **Openstack User Domain Name** and **Openstack Project Domain Name**:
  Required. The domains of the user and of the project, for example `Default`.
- **Openstack Tenant Id** and **Openstack Tenant Name**: Required. The ID and
  name of the project.
- **Openstack Username** and **Openstack Password**: Required. The credentials
  of an OpenStack user.
- **Openstack Flavor**: Required. The flavor of the new server, by name or ID.
- **Openstack Region Name**: The region used to select the service endpoints.
- **Openstack Network**: The network to attach the server to, by name or ID.
- **Openstack Security Groups**: A comma-separated list of security groups for
  the server.

## 4. `vmware+scaleway` protocol

The `vmware+scaleway` protocol converts a VMware backup as `vmware+v2v` does,
then restores it to Scaleway. It configures the system disk to run on Scaleway,
which requires a Linux guest that uses deb or rpm packages. Each converted disk
is uploaded to **Scaleway Bucket**, imported as a snapshot, and turned into a
volume. Plakar then creates and starts a new instance named after the virtual
machine, or attaches the volumes to an existing instance.

#### Restore flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart TD
  Store["Kloset Store"]

  subgraph Edge["Edge"]
    Restore["Restore process"]
    V2V["virt-v2v"]
  end

  subgraph Scaleway["Scaleway Project"]
    Bucket["Object Storage bucket"]
    Snapshots["Snapshots"]
    Volumes["New volumes"]
    Instance["New or existing<br/>instance"]
  end

  Store --> Restore
  Restore --> V2V
  V2V -->|"converted disks"| Bucket
  Bucket --> Snapshots
  Snapshots --> Volumes
  Volumes --> Instance
{{< /mermaid >}}
<!-- prettier-ignore-end -->

### Destination configuration

A destination app using this protocol accepts the **V2v** settings of
[`vmware+v2v`](#2-vmwarev2v-protocol), and the following settings.

- **Scaleway Access Key** and **Scaleway Secret Key**: Required. A Scaleway API
  key, used for the API and Object Storage.
- **Scaleway Project Id**: Required. The project that receives the snapshots,
  volumes and instance.
- **Scaleway Bucket**: Required. The Object Storage bucket used to upload the
  disks.
- **Scaleway Zone**: The zone of the instance and volumes, for example
  `fr-par-1`.
- **Scaleway Server Id**: The ID of an existing instance to attach the volumes
  to. Leave it unset, or set it to `spawn`, to create a new instance.
- **Scaleway Commercial Type**: The commercial type of a new instance. Defaults
  to `DEV1-S`.
