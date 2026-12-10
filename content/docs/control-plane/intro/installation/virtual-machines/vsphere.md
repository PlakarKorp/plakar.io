---
title: "VMware vSphere"
date: "2026-06-09T00:00:00Z"
weight: 1
summary:
  "How to install Plakar Control Plane on vCenter using vSphere HTML Client"
aliases:
  - /control-plane-docs/intro/installation/vitual-machines/vsphere
---

# VMware vSphere Installation

Plakar Control Plane can be deployed on vCenter using the vSphere HTML Client.
Two deployment methods are supported:

- **OVA**: imports a pre-built appliance with the recommended virtual machine
  configuration already defined, including CPU and memory settings
- **ISO**: creates a virtual machine manually and boot from the Plakar Control
  Plane ISO image, requiring the virtual machine configuration to be done
  manually

Both images can be downloaded from the
[Plakar Control Plane Downloads Page](https://www.plakar.io/download).

## Creating the Virtual Machine

{{< tabs >}}

{{< tab label="OVA" >}}

In the vSphere HTML Client, open **Hosts and Clusters** (first column on the
sidebar), right-click the datacenter that will contain the appliance, and select
**Deploy OVF Template**.

![](../images/ovhcloud-ova-1.png)

### Select an OVF template

The deployment wizard supports both a local file upload and a remote HTTP or
HTTPS URL. For most deployments, choose **Local file** and upload the Plakar OVA
from your workstation.

> [!WARNING]+
>
> URL-based imports are more sensitive to reachability and URL format than a
> direct upload. If you use the URL option, the OVA must be hosted at a stable,
> directly reachable HTTP or HTTPS URL that the VMware infrastructure can fetch.
> For a standalone installation, a local file upload is the more predictable
> path.

![](../images/ovhcloud-ova-2.png)

### Specify a name and target location

Enter a name for the virtual machine and select the datacenter as the target
location.

![](../images/ovhcloud-ova-3.png)

### Select a compute resource

Select the destination compute resource for the datacenter. This will typically
be your cluster, for example `Cluster1`.

![](../images/ovhcloud-ova-4.png)

### Review details

The wizard displays package metadata for the OVA. It is normal for vSphere to
warn that the OVF package contains advanced configuration options. VMware
documents that these settings can include BIOS UUID information, MAC addresses,
boot order, and PCI slot numbers. If the OVA was downloaded from the Plakar
downloads page, this warning is expected and can be dismissed by clicking
**Next**.

![](../images/ovhcloud-ova-5.png)

### Select storage

Select the datastore that will hold the virtual machine configuration and disk
files.

> [!NOTE]+
>
> Avoid selecting a host-local datastore such as `storageLocal` for production
> deployments. A host failure will leave the virtual machine unable to restart
> if its disk files are on local storage that is not accessible to other hosts
> in the cluster.

![](../images/ovhcloud-ova-6.png)

### Select networks

Map the source network to the destination network segment you have prepared in
your vCenter environment. If your environment uses an NSX-backed network
segment, select it as the destination network, for example `plakar-network`.

![](../images/ovhcloud-ova-7.png)

### Ready to complete

Review your selections and click **Finish**. You can monitor the import progress
from **Recent Tasks** until the virtual machine appears in the inventory.

![](../images/ovhcloud-ova-8.png)

{{< /tab >}}

{{< tab label="ISO" >}}

The ISO installation method creates a new virtual machine manually and boots it
from the Plakar Control Plane ISO image. This method is used when you want to
configure the virtual machine hardware yourself instead of importing the
pre-built OVA appliance.

### Upload the ISO to a datastore

Before creating the virtual machine, upload the Plakar Control Plane ISO to a
datastore that can be accessed by the host or cluster that will run the
appliance.

In the vSphere HTML Client, open the datastore where you want to store the ISO,
then open the Files view. Create a folder for ISO images if needed, then upload
the Plakar Control Plane ISO from your workstation.

![](../images/ovhcloud-iso-4.png)

> [!NOTE]+
>
> Prefer a shared datastore for ISO images and production virtual machines.
> Keeping the ISO or the virtual machine disk files on host-local storage can
> cause access issues when the VM needs to run on another host.

### Create a new virtual machine

In the vSphere HTML Client, open **Hosts and Clusters** (first column on the
sidebar), right-click the datacenter that will contain the appliance, and select
**New Virtual Machine**.

![](../images/ovhcloud-iso-1.png)

### Select a creation type

Select **Create a new virtual machine** and click **Next**.

### Specify a name and target location {#iso-specify-a-name-and-target-location}

Enter a name for the virtual machine and select the datacenter as the target
location.

### Select a compute resource {#iso-select-a-compute-resource}

Select the destination compute resource for the datacenter. This will typically
be your cluster, for example `Cluster1`.

### Select storage {#iso-select-storage}

Select the datastore that will hold the virtual machine configuration and disk
files.

> [!NOTE]+
>
> Avoid selecting a host-local datastore such as `storageLocal` for production
> deployments. A host failure will leave the virtual machine unable to restart
> if its disk files are on local storage that is not accessible to other hosts
> in the cluster.

### Select compatibility

The compatibility setting determines the virtual hardware version available to
the virtual machine. Leave this at the default, **ESXi 8.0 U2 and later**
(hardware version 21), which provides the best performance and access to the
latest features supported by your vCenter environment. Click **Next**.

![](../images/ovhcloud-iso-2.png)

### Select a guest OS

Set the guest OS family to **Linux**, then select the closest modern 64-bit
Linux profile available in your vCenter. On many vSphere 8 environments, this
option is **Other 6.x or later Linux (64-bit)**. Click Next.

![](../images/ovhcloud-iso-3.png)

### Customize hardware

Set the CPU, memory and hard disk of the virtual machine according to
[Appliance Sizing](../../../appliance/sizing). The hard disk is the data disk,
which stores the database, logs, and all Plakar state. Backups themselves are
stored wherever you configure using apps.

For the **CD/DVD Drive**, select **Datastore ISO File**, then browse to the
Plakar Control Plane ISO that you uploaded earlier. Enable **Connect At Power
On** so that the virtual machine boots from the ISO when it starts.

Attach the network adapter to the network segment you prepared for the
appliance, such as your NSX-backed segment or another destination network in
your vCenter environment. Select **Browse** then select your network, for
example `plakar-network`.

Other hardware settings can be left at their default values.

![](../images/ovhcloud-iso-5.png)

{{< /tab >}}

{{< /tabs >}}

## Add the data disk

On the ISO path, the data disk is already configured during virtual machine
creation, so this step is OVA-only. Before first power-on, right-click the VM,
select **Edit settings**, open the **Virtual Hardware** tab, click **Add New
Device**, select **Hard Disk**, and set it to the data disk size given in
[Appliance Sizing](../../../appliance/sizing).

![](../images/ovhcloud-iso-6.png)

## Configuring the Appliance

By default the appliance boots with DHCP networking and no SSH access. If that's
enough for you, skip ahead to
[Accessing Plakar Control Plane](#accessing-plakar-control-plane). Otherwise,
the appliance reads its settings from a cloud-init user data document, whose
keys are described in
[Appliance Configuration](../../../appliance/configuration). On vSphere, the
settings are delivered through guest info parameters, added under **Advanced
Parameters** before first power-on, or during the Deploy-OVF wizard's Customize
Template step on the OVA path. Pick one of the two tabs below.

If the appliance goes through a proxy or firewall, the hosts it has to reach are
listed in
[required outbound access](../../../appliance/configuration#required-outbound-access).

{{< tabs >}}

{{< tab label="Basic (flat keys)" >}}

For a single NIC and straightforward settings, every option is its own
`guestinfo.plakar.*` parameter, no YAML required.

Each parameter matches a key of the user data document. For a static IP, set
`guestinfo.plakar.ip`, `guestinfo.plakar.gateway` and `guestinfo.plakar.dns`
together. All three are required for the static IP to take effect. The other
parameters are independent of each other, so add only the ones you need.

| Parameter                            | Description                                               |
| ------------------------------------ | --------------------------------------------------------- |
| `guestinfo.plakar.http_proxy`        | HTTP proxy URL                                            |
| `guestinfo.plakar.https_proxy`       | HTTPS proxy URL (defaults to the HTTP proxy if omitted)   |
| `guestinfo.plakar.no_proxy`          | Comma-separated bypass list                               |
| `guestinfo.plakar.registry_mirrors`  | Comma-separated `upstream=prefix` pairs                   |
| `guestinfo.plakar.registry_insecure` | `true` to skip TLS verification for the mirror hosts      |
| `guestinfo.plakar.ntp_servers`       | Comma-separated NTP servers, as hostnames or IP addresses |
| `guestinfo.plakar.ip`                | Appliance IP address with CIDR mask                       |
| `guestinfo.plakar.gateway`           | Network gateway for the selected segment                  |
| `guestinfo.plakar.dns`               | DNS resolver used by the appliance, e.g. `1.1.1.1`        |

The gateway can usually be found from the NSX network segment configuration.
When a setting is given both as a parameter and in `guestinfo.userdata`, the
value from the user data is used.

To allow SSH access, list your keys under `ssh_authorized_keys` in a
`guestinfo.userdata` document, alongside your other
[advanced settings](#cloud-init-via-guestinfouserdata) if you have some:

```yaml
#cloud-config
ssh_authorized_keys:
  - ssh-ed25519 AAAA...
```

![](../images/ovhcloud-iso-7.png)

{{< /tab >}}

{{< tab label="Advanced (YAML)" >}}

For multiple NICs, static routes, or to bundle every setting into one document,
use `guestinfo.userdata` instead of the flat keys.

### Cloud-init via `guestinfo.userdata`

The document below sets every key. Remove the ones your environment does not
need, each key is optional.

```yaml
#cloud-config
ssh_authorized_keys:
  - ssh-ed25519 AAAA...

proxy:
  http: http://proxy.corp.example:3128
  https: http://proxy.corp.example:3128
  no_proxy: .corp.example

registry:
  mirrors:
    docker.io: harbor.corp.example/dockerhub-proxy
    ghcr.io: harbor.corp.example/ghcr-proxy
  insecure: false

releases:
  url: https://dist.corp.example/plakar/enterprise
  version: v1.1.2

ntp:
  servers:
    - 10.20.0.1
    - ntp.corp.example

network:
  ethernets:
    eth0:
      addresses: [10.0.1.5/24]
      gateway4: 10.0.1.1
      nameservers:
        addresses: [10.0.1.53]
      routes:
        - to: 172.16.0.0/16
          via: 10.0.1.254
```

Each key, including the network options and their rules, is described in
[Appliance Configuration](../../../appliance/configuration).

The network configuration can come from several places on vSphere. The appliance
uses the first one that defines at least one network interface, and ignores the
others:

1. A netplan document in `guestinfo.metadata`, in the format of the `network:`
   key
2. An OVF property set during the Deploy-OVF wizard's Customize Template step,
   if the deployed OVA defines one
3. The `guestinfo.plakar.*` parameters, from the Basic tab
4. The `network:` key inside `guestinfo.userdata`
5. DHCP

The OVF properties and the `guestinfo.plakar.*` parameters configure `eth0` only
and have no setting for routes. To add
[custom routes](../../../appliance/configuration#custom-routes), set them in
`guestinfo.metadata`, or in the `network:` key with no OVF property or
`guestinfo.plakar.ip` set.

The `guestinfo.userdata` field holds a single line, so line breaks are lost when
a YAML document is pasted into it. Encode the document in `base64` instead, and
set `guestinfo.userdata.encoding` to `base64`:

```sh
base64 -w0 < user-data.yaml
```

| Parameter                     | Description                                                    |
| ----------------------------- | -------------------------------------------------------------- |
| `guestinfo.userdata`          | The base64-encoded cloud-init document                         |
| `guestinfo.userdata.encoding` | `base64`, or `gzip+base64` for a document compressed with gzip |

Alternatively, the OVF property `plakar.userdata` can carry the same document
through the Deploy-OVF wizard's Customize Template step, instead of Advanced
Parameters. Its value is always base64-encoded, and it needs no encoding
parameter. When both `guestinfo.userdata` and `plakar.userdata` are set, the
appliance uses `guestinfo.userdata`.

{{< /tab >}}

{{< /tabs >}}

### Connect over SSH

If you configured an SSH key, connect to the booted appliance with the `plakar`
user:

```sh
ssh plakar@<assigned-ip>
```

Replace `<assigned-ip>` with the appliance's configured or DHCP-assigned IP
address.

## Accessing Plakar Control Plane

Power on the virtual machine. Once the appliance has booted, Plakar Control
Plane is reached from a browser at `http://<assigned-ip>`, the IP address
configured for the appliance or assigned by DHCP.

For production environments, restrict access to trusted IP ranges, private
networking, a VPN, or a reverse proxy or load balancer with TLS.

For first-time installations, you will be guided through the enrollment process
to:

- Register the instance with Plakar services for licensing and billing
- Create the initial administrator account

See the [enrollment](../../enrollment) documentation for more details.
