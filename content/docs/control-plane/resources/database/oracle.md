---
title: "Oracle Database"
date: "2026-11-23T00:00:00Z"
weight: 6
summary: "How to configure an Oracle Database resource in Plakar Control Plane."
---

# Oracle Database

The Oracle integration allows Plakar Control Plane to back up and restore a
whole Oracle container database (CDB), every PDB included, with RMAN. The
database stays open during a backup. A snapshot holds the datafiles, the
archived logs that make them consistent, the control file and the spfile, so it
rebuilds the database on the server it was taken from or on a new one.

## Running Oracle tasks on an edge

RMAN connects only to the local instance, so Oracle tasks run on an
[edge](../../edges) installed on the database server itself.

Enroll the edge of each database server in an edge pool of its own, and assign
the Oracle resource of that server to it. PCP runs a task on any edge of the
pool, so a pool shared by several servers sends tasks to edges that cannot reach
the database. See
[selecting an edge](../../edges/running-tasks#selecting-an-edge).

RMAN connects as SYSDBA with OS authentication, as the OS user of the edge. That
user must be in the OSDBA group (`dba`), as the OSBACKUPDBA group (`backupdba`)
alone is refused, and in the Oracle inventory group (`oinstall`).

### Edges under systemd

Every restore starts the database instance inside the systemd service of the
edge. When that service stops or restarts, systemd kills the database with it.
Set `KillMode=process` on the service so systemd stops only the edge:

```sh
systemctl edit <edge-service>
```

```ini
[Service]
KillMode=process
```

## Inventory Management

Currently no [managed inventory](../../inventories#managed-inventories) can
discover Oracle databases. You need to set up a
[self-managed inventory](../../inventories/self-managed) before adding an Oracle
resource.

### Adding Oracle as a resource

When using a self-managed inventory, register the resource with `Database` as
the class and the hostname of the database server as the endpoint. RMAN does not
use the endpoint to connect. See [resources documentation](../../resources) for
how to set up resources on a self-managed inventory.

#### Backup flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR
  subgraph Server["Database server"]
    CDB["Oracle CDB"]
    Edge["Edge<br/>runs RMAN"]
    Staging["Staging directory"]
  end

  Store["Kloset Store"]

  CDB -->|"RMAN backup"| Staging
  Staging --> Edge
  Edge -->|"Encrypt & deduplicate"| Store
{{< /mermaid >}}
<!-- prettier-ignore-end -->

#### Restore flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR
  Store["Kloset Store"]

  subgraph Server["Database server"]
    Edge["Edge<br/>runs RMAN"]
    Staging["Staging directory"]
    CDB["Oracle CDB"]
  end

  Store --> Edge
  Edge --> Staging
  Staging -->|"RMAN restore & recover"| CDB
{{< /mermaid >}}
<!-- prettier-ignore-end -->

## Shared configuration

The following settings are available when configuring both source and
destination apps.

- **Sid**: Required. The `ORACLE_SID` of the container database.
- **Oracle Home**: The `ORACLE_HOME` RMAN runs with. Defaults to the one in the
  environment of the edge.
- **Rman Path**: The path to the `rman` command. Defaults to `bin/rman` in
  **Oracle Home** when it is set, and to `rman` in the `$PATH` of the edge
  otherwise.
- **Backup Dir**: The directory backups and restores stage the RMAN backup
  pieces in. Defaults to the system temporary directory.
- **Nfs Mount**: Linux only. An NFS share mounted on the database server, used
  instead of **Backup Dir**. See
  [Staging on an NFS share](#staging-on-an-nfs-share).

### Staging directory

The database writes and reads the backup pieces as its own OS user, usually
`oracle`. Each backup and restore stages them, unencrypted, in a new directory
under **Backup Dir** with mode `0770`, and removes it at the end. The edge
encrypts the pieces before they leave the server for the store. **Backup Dir**
needs free space for a full backup of the CDB.

Unless the edge runs as the database user, give **Backup Dir** a group the
database user belongs to, with the setgid bit so each staging directory inherits
it:

```sh
install -d -o <edge-user> -g oinstall -m 2770 /var/lib/plakar-edge/rman
```

A default ACL that grants the database user `rwx` works too.

### Staging on an NFS share

On Linux, **Nfs Mount** stages the backup pieces on an NFS share instead of
**Backup Dir**. You cannot set both. RMAN writes the pieces to the share, and
the edge reads them from it, both on the database server.

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR

subgraph Server["Database server"]
  RMAN["RMAN"]
  Plakar["Edge"]
end

NFS["NFS server"]
Store["Kloset Store"]

RMAN -->|"Backup pieces"| NFS --> Plakar --> Store
{{< /mermaid >}}
<!-- prettier-ignore-end -->

The share needs room for a full backup of the CDB and holds the pieces
unencrypted, so export it to the database server only.

We recommend Oracle's Direct NFS client (dNFS) over the NFS client of the
kernel. Turn it on by relinking the Oracle binary with
`make -f ins_rdbms.mk dnfs_on` in `$ORACLE_HOME/rdbms/lib`. dNFS connects from
an unprivileged port, so the export needs the `insecure` option, which only
lifts the check for ports below 1024. Without it, Oracle falls back to the
kernel client and only says so in the alert log.

**Nfs Mount** must be an NFS mount, not a local directory. Mount it over NFSv3
with `hard`, since a `soft` mount can lose writes:

```txt
nas:/export/rman  /mnt/plakar-rman  nfs  vers=3,proto=tcp,hard,rsize=1048576,wsize=1048576,timeo=600,_netdev,nofail  0 0
```

Create `plakar/` on the share with the same group as **Backup Dir**:

```sh
install -d -o <edge-user> -g oinstall -m 2770 /mnt/plakar-rman/plakar
```

The edge user, the database user and `oinstall` need the same numeric IDs on the
NAS as on the database server. Each server writes under `plakar/<hostname>/`, so
several servers can share one export.

## Destination configuration

The following settings are available when configuring destination apps.

- **Mode**: Required. **snapshot** restores the CDB as of the snapshot,
  **latest** recovers it to the last commit, and **clone** restores it as a new
  database. See [Restoring a database](#restoring-a-database).
- **Clone Name**: Required with **clone**. The name of the new database, up to 8
  letters, digits or underscores.
- **Clone Dest**: Required with **clone**. An absolute path the database user
  can write to, under which the files of the clone go.

## Backing up a database

A backup takes every datafile and every archived log written while it runs, so
each snapshot restores on its own, without any other backup. Schedule the tasks
of a database so that only one backup or restore runs at a time.

## Restoring a database

With the **snapshot** mode, a restore rebuilds the whole CDB as of the snapshot.
It aborts the instance first, so every PDB is down until it completes, and
overwrites everything, including the spfile, the control file and the online
redo logs. The database opens with `RESETLOGS`.

When block change tracking is on, the restore turns it off, and back on once the
database is open. When the directory of the tracking file is missing, as on a
new server, the file goes under `db_create_file_dest`.

The destination instance must have the same `ORACLE_SID` as the source. PCP
refuses the restore when the instance has a database with another DBID mounted.
A database that is shut down cannot be checked, so make sure it is the one the
snapshot was taken from, or that there is none.

A new server needs:

- the same Oracle release, on a platform of the same byte order
- the same `ORACLE_SID`, with the edge user in its OSDBA and Oracle inventory
  groups
- the directories the spfile names, such as the audit, diagnostic, datafile and
  control file locations

### Restoring to the last commit

With the **latest** mode, a restore puts the datafiles of the snapshot back
under the database's own control file, then applies every redo log written
since. No committed transaction is lost. Use it after losing datafiles, when the
control files and the redo logs survive. The spfile is left untouched, and the
database opens without `RESETLOGS`.

It only restores the database the snapshot was taken from, in the same
incarnation. Use the **snapshot** mode instead when:

- the control files are lost
- the database was opened with `RESETLOGS` since the snapshot
- redo logs written since the snapshot are missing. The restore then fails and
  leaves the database mounted.

### Cloning a database

Cloning is experimental. With the **clone** mode, a restore builds a new
database with a DBID of its own from the snapshot, for a test copy or a disaster
recovery rehearsal. It never reaches the source database.

The clone's files go under `<Clone Dest>/<CLONE_NAME>`, and its spfile in
`$ORACLE_HOME/dbs`. The **Sid** of the destination must name an instance with no
database: none mounted, and no parameter file in `$ORACLE_HOME/dbs`. The clone
has no recovery area, Data Guard configuration or other archive destination, and
three online redo log groups of 200 MB.

Before retrying a failed clone, shut its instance down and remove its spfile
from `$ORACLE_HOME/dbs` and its files under `<Clone Dest>/<CLONE_NAME>`.

## Limitations

- RAC is not supported. A backup of a RAC database fails.
- A snapshot taken while the spfile was in ASM cannot be restored.
- RMAN never backs up the Transparent Data Encryption (TDE) keystore, and a
  restore of encrypted tablespaces needs it. A backup warns when the database
  has encrypted tablespaces. Back up the keystore separately.
- A snapshot holds every PDB of its CDB. When the PDBs of one CDB belong to
  different tenants, back the CDB up to a store that only people allowed to see
  every PDB can read.
