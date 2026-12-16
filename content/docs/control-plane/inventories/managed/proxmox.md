---
title: "Proxmox"
date: "2026-12-16T00:00:00Z"
weight: 8
summary: "Connect and manage a Proxmox inventory in Plakar Control Plane."
---

# Proxmox Inventory

The Proxmox inventory connects Plakar Control Plane to the Proxmox VE API of a
host or cluster and discovers its virtual machines and containers. Each guest
becomes a resource that you can protect. A [policy](../../compliance/policies)
then also covers the guests created after it.

## Supported Resources

| Resource                                             | Source | Store | Destination |
| ---------------------------------------------------- | ------ | ----- | ----------- |
| [Proxmox guests](../../resources/hypervisor/proxmox) | Yes    | No    | Yes         |

Backing up a virtual machine requires the Plakar Proxmox VE backup provider on
every node. See the [Proxmox resource](../../resources/hypervisor/proxmox) page.

## Authentication

The inventory authenticates with a Proxmox API token. It reads the cluster
state, which the `PVEAuditor` role on `/` grants. Create a dedicated user and a
token with privilege separation, so the token holds exactly the permissions
granted to it:

```bash
pveum user add plakar@pve
pveum user token add plakar@pve inventory --privsep 1
pveum acl modify / --tokens 'plakar@pve!inventory' --roles PVEAuditor
```

`pveum user token add` shows the token secret once.

When creating a Proxmox inventory, provide the following information:

- **Name**: a name for the inventory.
- **API URL**: the Proxmox API address, such as `https://pve.example.com:8006`.
  Without a scheme, the port defaults to `8006`. With `https://`, it defaults to
  `443`, and a path prefix is accepted for a reverse proxy.
- **Token ID**: the token ID, such as `plakar@pve!inventory`.
- **Token secret**
- **Skip TLS verification** (optional): disables certificate validation, for the
  self-signed certificate Proxmox ships with.

## Discovered resources

Each synchronization lists the virtual machines and containers of every node.
Templates are not listed. A guest on an unreachable node is still listed, with
the `status=unknown` tag.

Each guest is identified by the URN `urn:proxmox:<cluster>:<qemu|lxc>:<vmid>`.
On a standalone host, `<cluster>` is the node name. Joining the host to a
cluster, or renaming the cluster, therefore changes the URNs of its guests.

The endpoint of a guest is the cluster network IP of its node, because a backup
must run on that node. Plakar Control Plane, or the edge that runs the backup,
must reach that IP. When the node has no IP, the node name is used instead.

Each guest carries its Proxmox tags, plus `pool=<pool>`, `type=<qemu|lxc>` and
`status=<status>`. Proxmox tags cannot contain `:`, so the inventory translates
dashed tags to the
[environment and data class tags](../../resources#environment-and-data-class-tags):

| Proxmox tag                                                                  | Plakar tag                  |
| ---------------------------------------------------------------------------- | --------------------------- |
| `plakar-environment-<name>`, `plakar-env-<name>`                             | `plakar:environment:<name>` |
| `plakar-data-class-<name>`, `plakar-dataclass-<name>`, `plakar-class-<name>` | `plakar:data-class:<name>`  |

PCP synchronizes the inventory periodically, every 15 minutes by default. See
[inventory synchronization](../#inventory-synchronization).
