---
title: "Baremetal"
date: "2026-08-14T00:00:00Z"
weight: 1
summary: "How to install Plakar Control Plane on OVHcloud Baremetal"
---

# OVHcloud Bare Metal Installation

Plakar Control Plane can be deployed on an OVHcloud dedicated server using the
official `QCOW2` image. The image can be downloaded from the
[Downloads Page](/download).

## Ordering a Dedicated Server

In the OVHcloud Control Panel, open **Bare Metal Cloud**, select **Dedicated
servers**, then **Order a dedicated server**.

Choose a server according to [Appliance Sizing](../../../appliance/sizing),
which gives the CPU, memory and disks for each size of deployment. The server
needs two disks: one for the appliance system, and one for the Plakar Control
Plane data.

> [!NOTE]+
>
> Dedicated servers on OVHcloud are preconfigured hardware offers, so you cannot
> always select an exact combination of CPU, RAM, and disk sizes. Choose the
> closest available offer to the recommended specifications above.

## Installing the Appliance

The Plakar Control Plane appliance is distributed as a `QCOW2` image. OVHcloud
allows custom images to be installed through its custom OS flow. After ordering
a dedicated server, the following setup is required.

### OS Setup

In the **Operating system** step, set **Category** to **Custom** and **Operating
System** to **Bring Your Own Image**.

![](../images/baremetal-1.png)

### Appliance Image

In the **Options** step, provide a publicly accessible URL for the Plakar
Control Plane `QCOW2` image in **Image URL**. You can use the download link from
the [Downloads Page](/download/), or host the image yourself on publicly
accessible storage such as an S3 bucket. Set **Image Type** to **qcow2**.

You can optionally provide a checksum to verify the image during installation.
The Downloads Page publishes a `SHA-256` checksum for each image. If you provide
a checksum, enter it in **Image checksum** and set **Image checksum type** to
**sha256**.

![](../images/baremetal-2.png)

### Config Drive UserData

Config Drive UserData contains the cloud-init configuration used by the
appliance, such as SSH access, a proxy, registry mirrors or a static IP address.
See [Configuring the Appliance](#configuring-the-appliance) for more
information.

### EFI Bootloader

The appliance boots through `UEFI`. Set **EFI bootloader path** to:

```text
\EFI\BOOT\BOOTX64.EFI
```

### SSH Key

Leave **Public SSH key** blank. The appliance does not read the SSH key set by
OVHcloud. If you need SSH access, provide your public key through **Config Drive
UserData**, as described in
[SSH access](../../../appliance/configuration#ssh-access). The appliance uses
the `plakar` user for SSH access.

## Configuring the Appliance

The appliance reads its settings from the cloud-init document passed in **Config
Drive UserData** during installation. The keys of that document are described in
[Appliance Configuration](../../../appliance/configuration). Every key works on
OVHcloud bare metal, including `network` for a static IP address, several
interfaces or custom routes. Without it, the appliance uses DHCP.

If the appliance goes through a proxy or firewall, the hosts it has to reach are
listed in
[required outbound access](../../../appliance/configuration#required-outbound-access).

### Writing the UserData

Paste the cloud-init document into **Config Drive UserData**. The document below
sets every key. Remove the ones your environment does not need, each key is
optional.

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

### Connect over SSH

If you configured an SSH public key, connect to the appliance using the `plakar`
user:

```sh
ssh plakar@<server-ip-address>
```

Replace `<server-ip-address>` with the public IP address assigned to the
dedicated server.

## Accessing Plakar Control Plane

Once the installation settings are configured, confirm the order to start the
installation.

> [!NOTE]+
>
> The first boot may take some time while the appliance completes its initial
> setup.

Once the appliance has finished its first boot, Plakar Control Plane is reached
from a browser at `http://<server-ip-address>`, the public IP address of the
dedicated server. For first-time installations, you will be guided through the
enrollment process to:

- Register the instance with Plakar services for licensing and billing
- Create the initial administrator account

See the [enrollment](../../enrollment) documentation for more details.
