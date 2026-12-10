---
title: "VMware"
date: "2026-09-28T00:00:00Z"
weight: 31
summary: "Back up and restore VMware vSphere virtual machines with Plakar."
---

# VMware

The VMware integration backs up virtual machines managed by a vCenter Server. It
restores them to vSphere, or converts them with virt-v2v into KVM disk images,
OpenStack servers or Scaleway instances. Each source targets a single virtual
machine, and each backup captures its disks along with the configuration needed
to recreate it.

The integration includes two connectors:

| Connector type            | Description                                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------------------- |
| **Source connector**      | Back up a virtual machine from vSphere into a Kloset store.                                       |
| **Destination connector** | Restore a virtual machine from a Kloset store to vSphere, KVM disk images, OpenStack or Scaleway. |

The destination connector supports four protocols. The source connector supports
`vmware` only.

| Protocol           | What a restore produces                                       |
| ------------------ | ------------------------------------------------------------- |
| `vmware`           | The virtual machine in vSphere, in place or as a new one.     |
| `vmware+v2v`       | QCOW2 disk images that run on KVM.                            |
| `vmware+openstack` | An OpenStack server booting from volumes made from the disks. |
| `vmware+scaleway`  | A new Scaleway instance, or new volumes on an existing one.   |

**Requirements**

- A vCenter Server reachable from the machine running Plakar.
- vSphere credentials for that vCenter Server.
- For `vmware+v2v`, `vmware+openstack` and `vmware+scaleway`, a Linux machine
  running Plakar with virt-v2v and KVM installed. See the
  [`vmware+v2v` protocol](#2-vmwarev2v-protocol).

## Installation

The VMware integration is distributed as a pre-built package only. Unlike most
Community integrations, it has no public source repository, so
`plakar pkg build` cannot produce it. It remains free to install with a Plakar
account. See
[source availability](../../guides/managing-packages/#source-availability) for
how this differs from the other integrations.

> [!NOTE]+ Logging In
>
> Pre-built packages require Plakar authentication. See
> [Logging in to Plakar](../../guides/logging-in-to-plakar) for details.

Install the VMware package:

```bash
$ plakar pkg add vmware
```

Verify installation:

```bash
$ plakar pkg show
```

To list, upgrade, or remove the package, see
[managing packages guide](../../guides/managing-packages).

## 1. `vmware` protocol

The `vmware` protocol backs up a virtual machine from vSphere and restores it to
vSphere.

### Identifying a virtual machine

The `location` of a source or destination selects the virtual machine by its
vCenter instance UUID, for example `vmware://<instance-uuid>`. The vCenter
Server and the datacenter containing the virtual machine are set separately with
`vsphere_server` and `vsphere_datacenter`.

The vSphere Client does not display the instance UUID. The UUID in the URL of a
virtual machine page belongs to the vCenter Server, not to the virtual machine,
and the UUID reported inside the guest operating system is a different
identifier. Retrieve the instance UUID with a vSphere API tool such as
[`govc`](https://github.com/vmware/govmomi/tree/main/govc), where it is exposed
as the `config.instanceUuid` property of the virtual machine. For a virtual
machine named `myvm` in the `Datacenter` datacenter:

```bash
$ export GOVC_URL=vcenter.example.com
$ export GOVC_USERNAME=<username>
$ export GOVC_PASSWORD=<password>
$ govc object.collect -s /Datacenter/vm/myvm config.instanceUuid
421b9d3a-8c2e-4f1a-9b7d-3e5f6a7b8c9d
```

A virtual machine inside a folder is addressed by its full inventory path, such
as `/Datacenter/vm/production/myvm`.

### How a backup works

A backup starts by taking a temporary vSphere snapshot of the virtual machine.
Plakar reads the disks from that snapshot, so the virtual machine keeps running
during the backup. Alongside the disks, it stores the configuration needed to
recreate the virtual machine. The snapshot is removed once the backup completes.

#### Transport modes

A backup transfers disks in one of three modes, set with `transport_mode`, and
the mode decides the format the disks are stored in.

| Mode      | Disk format           | Transfer                                                       |
| --------- | --------------------- | -------------------------------------------------------------- |
| `hotadd`  | Raw disk contents     | Attached to the virtual machine running Plakar and read there. |
| `nbd`     | Raw disk contents     | Streamed over the ESXi NFC socket.                             |
| `nfchttp` | Stream-optimized VMDK | Downloaded over vCenter HTTP NFC.                              |

The default, `auto`, uses `hotadd` when the machine running Plakar meets the
[hot-add prerequisites](#hot-add-prerequisites), and `nbd` otherwise. Setting
`transport_mode=hotadd` makes the backup fail instead of falling back to `nbd`.

#### Hot-add prerequisites

With `hotadd`, Plakar attaches the disks of the snapshot to the virtual machine
it runs in, reads them as local block devices, then detaches them. This keeps
disk data off the network. It requires that:

- Plakar runs inside a virtual machine managed by the same vCenter Server.
- The user running Plakar is in the `disk` group, so it can read block devices.
- That virtual machine has a SCSI controller with empty slots. Hot-add attaches
  the disks being transferred to these slots, so add empty slots to it before
  using `hotadd`.
- The vSphere account has the `VirtualMachine.Config.AddRemoveDevice` privilege
  on that virtual machine.

The virtual machine running Plakar cannot back itself up over `hotadd`. With
`auto`, its own backup uses `nbd`.

### How a restore works

The `location` of a destination determines whether a restore overwrites an
existing virtual machine or creates a new one:

- **In place**, with `vmware://<instance-uuid>`. Plakar replaces the disks of
  the virtual machine with that instance UUID with the disks from the snapshot.
  The snapshot must have been taken from that same virtual machine. A running
  virtual machine is shut down before the swap and started again afterwards. The
  disks it had before the restore are deleted.
- **As a new virtual machine**, with `vmware://spawn`. Plakar creates a virtual
  machine from the configuration and disks stored in the snapshot, and leaves it
  powered off. It adds a suffix to the original name if that name is in use. The
  restore fails if a folder with the new name already exists on the datastore.
  Each disk is allocated as thin, lazy-zeroed thick or eager-zeroed thick, as
  recorded in the snapshot, and as thin when the snapshot does not record it.

A restore writes raw disks over `hotadd` when the machine running Plakar meets
the [hot-add prerequisites](#hot-add-prerequisites), and over `nbd` otherwise.

#### Network adapters

A virtual machine restored as new is attached to networks in the target
environment according to `network_adapter_restore_mode`:

- `preserve` maps each network of the original virtual machine to a compatible
  network of the same name in the target environment. The restore fails if any
  of them is missing. This is the default.
- `disconnected` attaches every adapter to the port group set in
  `network_recovery_port_group` and leaves it disconnected. The virtual machine
  can then be started without reaching any network, for example to inspect it
  after a ransomware incident.
- `remove` creates the virtual machine without network adapters.

On an NSX segment, each adapter of the new virtual machine gets its own NSX
port. It does not take over the network attachment of the original virtual
machine.

#### Backup flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR

subgraph Source["vSphere"]
  VM["Virtual Machine"]
  Snap["Temporary snapshot"]
  VM --> Snap
end

Via["Disk transfer<br/>hotadd, nbd or nfchttp"]

Plakar["Plakar"]

Transform["Encrypt & deduplicate"]

Store["Kloset Store"]

Snap --> Via --> Plakar --> Transform --> Store
{{< /mermaid >}}
<!-- prettier-ignore-end -->

#### Restore flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR

Store["Kloset Store"]

Plakar["Plakar"]

Transform["Decrypt & reconstruct"]

Via["vSphere API<br/>over HTTPS"]

subgraph Destination["vSphere"]
  VM["Existing or new<br/>Virtual Machine"]
end

Store --> Plakar --> Transform --> Via --> VM
{{< /mermaid >}}
<!-- prettier-ignore-end -->

### Shared configuration

The following options apply to both source and destination connectors using the
`vmware` protocol.

| Option                    | Required | Description                                                                                           |
| ------------------------- | -------- | ----------------------------------------------------------------------------------------------------- |
| `location`                | Yes      | `vmware://<instance-uuid>`, or `vmware://spawn` for a destination restoring as a new virtual machine. |
| `vsphere_server`          | Yes      | Hostname or IP address of the vCenter Server.                                                         |
| `vsphere_datacenter`      | Yes      | Name of the vSphere datacenter containing the virtual machine.                                        |
| `vsphere_username`        | Yes      | vSphere account username.                                                                             |
| `vsphere_password`        | Yes      | vSphere account password.                                                                             |
| `vsphere_tls_ca_bundle`   | No       | PEM CA certificate used to verify the vCenter TLS certificate.                                        |
| `vsphere_tls_skip_verify` | No       | Skip vCenter TLS certificate verification. Defaults to `false`.                                       |

> [!WARNING]+ TLS Certificate Verification
>
> Setting `vsphere_tls_skip_verify=true` disables verification of the vCenter
> Server certificate, leaving the connection open to man-in-the-middle attacks.
> An attacker in that position can capture the vSphere credentials and read or
> alter virtual machine disks in transit. `nsx_skip_verify=true` does the same
> for the NSX Manager. Prefer setting `vsphere_tls_ca_bundle` for self-signed
> certificates. Never skip verification in production.

### Source configuration

When `nsx_url` is set, the backup also captures the NSX network state of the
virtual machine from the NSX Manager. A restore does not apply it.

| Option            | Required | Description                                                                                        |
| ----------------- | -------- | -------------------------------------------------------------------------------------------------- |
| `transport_mode`  | No       | `auto`, `hotadd`, `nbd` or `nfchttp`. See [Transport modes](#transport-modes). Defaults to `auto`. |
| `nsx_url`         | No       | NSX Manager endpoint.                                                                              |
| `nsx_username`    | No       | NSX account username. Defaults to `vsphere_username`.                                              |
| `nsx_password`    | No       | NSX account password. Defaults to `vsphere_password`.                                              |
| `nsx_skip_verify` | No       | Skip NSX TLS certificate verification. Defaults to the value of `vsphere_tls_skip_verify`.         |

### Destination configuration

| Option                         | Required    | Description                                                                                                |
| ------------------------------ | ----------- | ---------------------------------------------------------------------------------------------------------- |
| `network_adapter_restore_mode` | No          | `preserve`, `disconnected` or `remove`. See [Network adapters](#network-adapters). Defaults to `preserve`. |
| `network_recovery_port_group`  | Conditional | Port group used by `network_adapter_restore_mode=disconnected`. Required in that mode.                     |

### Examples

Back up a virtual machine as raw disks, the default:

```bash
$ plakar source add myvm vmware://421b9d3a-8c2e-4f1a-9b7d-3e5f6a7b8c9d \
  vsphere_server=vcenter.example.com \
  vsphere_datacenter=Datacenter \
  vsphere_username=<username> \
  vsphere_password=<password>

$ plakar at /var/backups backup "@myvm"
```

Back up the same virtual machine as stream-optimized VMDK instead:

```bash
$ plakar source add myvm-vmdk vmware://421b9d3a-8c2e-4f1a-9b7d-3e5f6a7b8c9d \
  vsphere_server=vcenter.example.com \
  vsphere_datacenter=Datacenter \
  vsphere_username=<username> \
  vsphere_password=<password> \
  transport_mode=nfchttp
```

Restore a snapshot in place onto the virtual machine it was taken from:

```bash
$ plakar destination add myvm-inplace vmware://421b9d3a-8c2e-4f1a-9b7d-3e5f6a7b8c9d \
  vsphere_server=vcenter.example.com \
  vsphere_datacenter=Datacenter \
  vsphere_username=<username> \
  vsphere_password=<password>

$ plakar at /var/backups restore -to "@myvm-inplace" <snapshot_id>
```

Restore a snapshot as a new virtual machine with its network adapters
disconnected:

```bash
$ plakar destination add myvm-restore vmware://spawn \
  vsphere_server=vcenter.example.com \
  vsphere_datacenter=Datacenter \
  vsphere_username=<username> \
  vsphere_password=<password> \
  network_adapter_restore_mode=disconnected \
  network_recovery_port_group=quarantine

$ plakar at /var/backups restore -to "@myvm-restore" <snapshot_id>
```

## 2. `vmware+v2v` protocol

The `vmware+v2v` protocol restores a `vmware` snapshot as QCOW2 disk images that
run on KVM. It needs no access to vSphere.

Plakar writes the disks and the configuration of the virtual machine from the
snapshot to `v2v_workdir`, then runs virt-v2v on them. virt-v2v adapts the guest
operating system to run on KVM and writes one QCOW2 image per disk to
`v2v_workdir`. The images stay there after the restore. The copy of the snapshot
data is deleted.

virt-v2v runs on the machine running Plakar, which needs virt-v2v and KVM
installed.

`vmware+openstack` and `vmware+scaleway` convert the virtual machine the same
way before creating it in the cloud, and accept the same options.

#### Restore flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR

Store["Kloset Store"]

Plakar["Plakar"]

Transform["Decrypt & reconstruct"]

subgraph Host["Machine running Plakar"]
  Workdir["v2v_workdir"]
  V2V["virt-v2v"]
  Images["QCOW2 images"]
  Workdir --> V2V --> Images
end

Store --> Plakar --> Transform --> Workdir
{{< /mermaid >}}
<!-- prettier-ignore-end -->

### Destination configuration

| Option             | Required | Description                                                                                                               |
| ------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------- |
| `location`         | Yes      | `vmware+v2v://`.                                                                                                          |
| `v2v_workdir`      | No       | Directory holding the staged virtual machine and the converted images.                                                    |
| `v2v_block_driver` | No       | `virtio-blk` or `virtio-scsi`, the disk bus of the converted virtual machine. Leave it unset to use the virt-v2v default. |
| `v2v_verbose`      | No       | `true` to add virt-v2v tracing to the restore output. Defaults to `false`.                                                |

### Example

Convert a snapshot to QCOW2 images:

```bash
$ plakar destination add myvm-kvm vmware+v2v:// \
  v2v_workdir=/srv/v2v

$ plakar at /var/backups restore -to "@myvm-kvm" <snapshot_id>
```

## 3. `vmware+openstack` protocol

The `vmware+openstack` protocol restores a `vmware` snapshot as a new OpenStack
server. Plakar converts the virtual machine as described in the
[`vmware+v2v` protocol](#2-vmwarev2v-protocol), then:

1. Uploads each converted disk as a temporary image, creates a volume from it,
   and deletes the image.
2. Creates a server named after the virtual machine, with the flavor set in
   `openstack_flavor`, booting from the volume of the first disk.
3. Attaches the volumes of the other disks to the server.

The `location` sets the availability zone of the server and its volumes.

#### Restore flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR

Store["Kloset Store"]

Plakar["Plakar"]

V2V["virt-v2v<br/>conversion"]

subgraph OpenStack["OpenStack Project"]
  Images["Temporary images"]
  Volumes["New volumes"]
  Server["New server"]
  Images --> Volumes --> Server
end

Store --> Plakar --> V2V --> Images
{{< /mermaid >}}
<!-- prettier-ignore-end -->

### Destination configuration

The destination accepts the `v2v_*` options of the
[`vmware+v2v` protocol](#2-vmwarev2v-protocol), and the following options.

| Option                          | Required | Description                                                                           |
| ------------------------------- | -------- | ------------------------------------------------------------------------------------- |
| `location`                      | Yes      | `vmware+openstack://<availability-zone>`, for example `vmware+openstack://RBX-A`.     |
| `openstack_auth_url`            | Yes      | Keystone authentication URL.                                                          |
| `openstack_user_domain_name`    | Yes      | Domain of the user, for example `Default`.                                            |
| `openstack_project_domain_name` | Yes      | Domain of the project, for example `Default`.                                         |
| `openstack_tenant_id`           | Yes      | ID of the project.                                                                    |
| `openstack_tenant_name`         | Yes      | Name of the project.                                                                  |
| `openstack_username`            | Yes      | OpenStack username.                                                                   |
| `openstack_password`            | Yes      | OpenStack password.                                                                   |
| `openstack_flavor`              | Yes      | Flavor of the new server, by name or ID.                                              |
| `openstack_region_name`         | No       | Region used to select the service endpoints. Distinct from the availability zone.     |
| `openstack_network`             | No       | Network to attach the server to, by name or ID. Use the ID when names are not unique. |
| `openstack_security_groups`     | No       | Comma-separated list of security groups for the server.                               |

### Example

```bash
$ plakar destination add myvm-openstack vmware+openstack://RBX-A \
  v2v_workdir=/srv/v2v \
  openstack_auth_url=https://auth.cloud.example.com/v3 \
  openstack_user_domain_name=Default \
  openstack_project_domain_name=Default \
  openstack_tenant_id=<project_id> \
  openstack_tenant_name=<project_name> \
  openstack_username=<username> \
  openstack_password=<password> \
  openstack_flavor=b3-8 \
  openstack_network=Ext-Net

$ plakar at /var/backups restore -to "@myvm-openstack" <snapshot_id>
```

## 4. `vmware+scaleway` protocol

The `vmware+scaleway` protocol restores a `vmware` snapshot to Scaleway. Plakar
converts the virtual machine as described in the
[`vmware+v2v` protocol](#2-vmwarev2v-protocol), then:

1. Configures the system disk of the guest to run on Scaleway. The guest must be
   a Linux distribution that uses deb or rpm packages.
2. Uploads each converted disk to `scaleway_bucket`, imports it as a snapshot,
   and deletes the uploaded object.
3. Creates a volume from each snapshot.

When `scaleway_server_id` is unset or `spawn`, Plakar creates an instance named
after the virtual machine, booting from the system disk, and starts it.
Otherwise, it attaches the new volumes to the instance with that ID.

The `location` sets the Scaleway region, and `scaleway_zone` the zone within it.

#### Restore flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR

Store["Kloset Store"]

Plakar["Plakar"]

V2V["virt-v2v<br/>conversion"]

subgraph Scaleway["Scaleway Project"]
  Bucket["Object Storage bucket"]
  Snapshots["Snapshots"]
  Volumes["New volumes"]
  Instance["New or existing<br/>instance"]
  Bucket --> Snapshots --> Volumes --> Instance
end

Store --> Plakar --> V2V --> Bucket
{{< /mermaid >}}
<!-- prettier-ignore-end -->

### Destination configuration

The destination accepts the `v2v_*` options of the
[`vmware+v2v` protocol](#2-vmwarev2v-protocol), and the following options.

| Option                     | Required | Description                                                                                         |
| -------------------------- | -------- | --------------------------------------------------------------------------------------------------- |
| `location`                 | Yes      | `vmware+scaleway://<region>`, for example `vmware+scaleway://fr-par`.                               |
| `scaleway_access_key`      | Yes      | Scaleway API access key, used for the API and Object Storage.                                       |
| `scaleway_secret_key`      | Yes      | Scaleway API secret key.                                                                            |
| `scaleway_project_id`      | Yes      | ID of the Scaleway project that receives the snapshots, volumes and instance.                       |
| `scaleway_bucket`          | Yes      | Object Storage bucket used to upload the disks.                                                     |
| `scaleway_zone`            | No       | Zone of the instance and volumes, for example `fr-par-1`. Defaults to the first zone of the region. |
| `scaleway_server_id`       | No       | ID of an existing instance to attach the volumes to. Unset or `spawn` creates a new instance.       |
| `scaleway_commercial_type` | No       | Commercial type of the new instance. Defaults to `DEV1-S`.                                          |

### Example

Restore a snapshot as a new Scaleway instance:

```bash
$ plakar destination add myvm-scaleway vmware+scaleway://fr-par \
  v2v_workdir=/srv/v2v \
  scaleway_access_key=<access_key> \
  scaleway_secret_key=<secret_key> \
  scaleway_project_id=<project_id> \
  scaleway_bucket=plakar-temp \
  scaleway_zone=fr-par-1

$ plakar at /var/backups restore -to "@myvm-scaleway" <snapshot_id>
```

## See also

- [VMware in Plakar Control Plane](/docs/control-plane/resources/compute/vmware)
- [Managing packages](../../guides/managing-packages)
