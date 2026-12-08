---
title: "NFS"
date: "2026-09-21T00:00:00Z"
weight: 5
summary: "How to configure an NFS resource in Plakar Control Plane."
---

# NFS

The NFS integration allows Plakar Control Plane to back up and restore files
hosted on an NFS export, and to host a Kloset store on one. Exports are served
by NAS appliances and Unix file servers. Plakar speaks NFSv3 directly to the
server, mounts the configured export, and reads or writes files under the
configured root path. Authorization uses AUTH_UNIX, meaning the numeric user and
group IDs presented to the server.

## Inventory Management

Currently no [managed inventory](../../inventories#managed-inventories) has the
capability of discovering NFS resources. You need to set up a
[self-managed inventory](../../inventories/self-managed) before adding an NFS
resource.

### Adding NFS as a resource

When using a self-managed inventory, you must register your resources manually
or import them from a CSV file.

To add an NFS server as a resource, use `File Storage` as the class. For the
endpoint, use the IP address or hostname of the target machine. See
[resources documentation](../../resources) for more information on how to set up
resources on a self-managed inventory.

#### Backup flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart TD
  subgraph Remote["NFS Server"]
    Files["Export<br/>Root path"]
  end

  subgraph Plakar["Plakar Control Plane"]
    Source["NFS<br/>Source app"]
    Backup["Backup process<br/>Encrypt & deduplicate"]
  end

  Store["Kloset Store"]

  Source -->|"NFSv3 connection"| Files
  Files -->|"read files"| Backup
  Backup --> Store
{{< /mermaid >}}
<!-- prettier-ignore-end -->

#### Restore flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart TD
  Store["Kloset Store"]

  subgraph Plakar["Plakar Control Plane"]
    Destination["NFS<br/>Destination app"]
    Restore["Restore process"]
  end

  subgraph Remote["NFS Server"]
    Files["Export<br/>Root path"]
  end

  Store --> Restore
  Destination --> Restore
  Restore -->|"NFSv3 connection"| Files
{{< /mermaid >}}
<!-- prettier-ignore-end -->

## Shared configuration

The following settings are available when configuring a source, destination or
store app.

- **Export**: The server export to mount, for example `/exports/data`. Takes
  precedence over the export named in the location.
- **Gid**: Numeric group ID presented to the server as the AUTH_UNIX credential.
  Defaults to `0`.
- **Root**: Path relative to the mounted export. For a source app it is the path
  to walk, for a destination app the path files are restored to, and for a store
  app the directory of the store. Defaults to `/`, the whole export.
- **Uid**: Numeric user ID presented to the server as the AUTH_UNIX credential.
  Defaults to `0`.

## Store configuration

The following extra setting is available when configuring a store app.

- **Kloset Passphrase**: The passphrase Plakar Control Plane uses to encrypt the
  store. This passphrase is required to access the store and must be kept safe.

## Store requirements

Plakar refuses to create a store in a directory that is not empty. It creates
the store directory and its contents with access for their owner only, so every
later access to the store must present the same **Uid**.
