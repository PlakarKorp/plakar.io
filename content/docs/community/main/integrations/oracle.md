---
title: "Oracle Database"
date: "2026-11-23T00:00:00Z"
weight: 41
summary: "Back up and restore an Oracle container database with RMAN."
---

# Oracle Database

The Oracle integration backs up and restores a whole Oracle container database
(CDB), every PDB included, with RMAN. The database stays open during a backup. A
snapshot holds the datafiles, the archived logs that make them consistent, the
control file and the spfile, so it rebuilds the database on the server it was
taken from or on a new one.

The integration includes two connectors:

| Connector type            | Description                                                   |
| ------------------------- | ------------------------------------------------------------- |
| **Source connector**      | Back up an open Oracle CDB into a Kloset store.               |
| **Destination connector** | Restore a CDB from a snapshot, in place or as a new database. |

**Requirements**

- A single-instance Oracle database. RAC is not supported.
- `plakar` running on the database server, as an OS user in the OSDBA (`dba`)
  and Oracle inventory (`oinstall`) groups.
- A staging directory, local or on an NFS share, shared with the OS user of the
  database, with free space for a full backup of the CDB.

## Installation

The Oracle integration is distributed as a pre-built package only. Unlike most
Community integrations, it has no public source repository, so
`plakar pkg build` cannot produce it. It remains free to install with a Plakar
account. See
[source availability](../../guides/managing-packages#source-availability) for
how this differs from the other integrations.

> [!NOTE]+ Logging In
>
> Pre-built packages require Plakar authentication. See
> [Logging in to Plakar](../../guides/logging-in-to-plakar) for details.

Install the Oracle package:

```bash
$ plakar pkg add oracle
```

Verify installation:

```bash
$ plakar pkg show
```

To list, upgrade, or remove the package, see
[managing packages guide](../../guides/managing-packages).

## Connecting to the database

RMAN connects only to the local instance, as SYSDBA with OS authentication, so
`plakar` runs on the database server. Its OS user must be in the OSDBA group
(`dba`), as the OSBACKUPDBA group (`backupdba`) alone is refused, and in the
Oracle inventory group (`oinstall`).

## Staging directory

The database writes and reads the backup pieces as its own OS user, usually
`oracle`. Each backup and restore stages them, unencrypted, in a new directory
under `backup_dir` with mode `0770`, and removes it at the end. Plakar encrypts
the pieces before they leave the server for the store. `backup_dir` needs free
space for a full backup of the CDB.

Unless `plakar` runs as the database user, give `backup_dir` a group the
database user belongs to, with the setgid bit so each staging directory inherits
it:

```sh
$ install -d -o plakar -g oinstall -m 2770 /var/lib/plakar/rman
```

A default ACL that grants the database user `rwx` works too.

## Staging on an NFS share

On Linux, `nfs_mount` stages the backup pieces on an NFS share instead of
`backup_dir`. You cannot set both. RMAN writes the pieces to the share, and
`plakar` reads them from it, both on the database server.

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR

subgraph Server["Database server"]
  RMAN["RMAN"]
  Plakar["Plakar"]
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

`nfs_mount` must be an NFS mount, not a local directory. Mount it over NFSv3
with `hard`, since a `soft` mount can lose writes:

```txt
nas:/export/rman  /mnt/plakar-rman  nfs  vers=3,proto=tcp,hard,rsize=1048576,wsize=1048576,timeo=600,_netdev,nofail  0 0
```

Create `plakar/` on the share with the same group as `backup_dir`:

```sh
$ install -d -o plakar -g oinstall -m 2770 /mnt/plakar-rman/plakar
```

The `plakar` user, the database user and `oinstall` need the same numeric IDs on
the NAS as on the database server. Each server writes under
`plakar/<hostname>/`, so several servers can share one export.

## How a backup works

A backup takes every datafile and every archived log written while it runs, so
each snapshot restores on its own, without any other backup. Run one backup or
restore of a database at a time.

## How a restore works

With `mode=snapshot`, a restore rebuilds the whole CDB as of the snapshot. It
aborts the instance first, so every PDB is down until it completes, and
overwrites everything, including the spfile, the control file and the online
redo logs. The database opens with `RESETLOGS`.

When block change tracking is on, the restore turns it off, and back on once the
database is open. When the directory of the tracking file is missing, as on a
new server, the file goes under `db_create_file_dest`.

The destination instance must have the same `ORACLE_SID` as the source. The
restore is refused when the instance has a database with another DBID mounted. A
database that is shut down cannot be checked, so make sure it is the one the
snapshot was taken from, or that there is none.

A new server needs:

- the same Oracle release, on a platform of the same byte order
- the same `ORACLE_SID`, with the user running `plakar` in its OSDBA and Oracle
  inventory groups
- the directories the spfile names, such as the audit, diagnostic, datafile and
  control file locations

## Restoring to the last commit

With `mode=latest`, a restore puts the datafiles of the snapshot back under the
database's own control file, then applies every redo log written since. No
committed transaction is lost. Use it after losing datafiles, when the control
files and the redo logs survive. The spfile is left untouched, and the database
opens without `RESETLOGS`.

It only restores the database the snapshot was taken from, in the same
incarnation. Use `mode=snapshot` instead when:

- the control files are lost
- the database was opened with `RESETLOGS` since the snapshot
- redo logs written since the snapshot are missing. The restore then fails and
  leaves the database mounted.

## Cloning a database

Cloning is experimental. With `mode=clone`, a restore builds a new database with
a DBID of its own from the snapshot, for a test copy or a disaster recovery
rehearsal. It never reaches the source database.

The clone's files go under `<clone_dest>/<CLONE_NAME>`, and its spfile in
`$ORACLE_HOME/dbs`. The destination `sid` must name an instance with no
database: none mounted, and no parameter file in `$ORACLE_HOME/dbs`. The clone
has no recovery area, Data Guard configuration or other archive destination, and
three online redo log groups of 200 MB.

Before retrying a failed clone, shut its instance down and remove its spfile
from `$ORACLE_HOME/dbs` and its files under `<clone_dest>/<CLONE_NAME>`.

## Configuration

Both connectors use the `oracle` protocol.

#### Backup flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR

subgraph Server["Database server"]
  CDB["Oracle CDB"]
  Staging["Staging directory"]
  Plakar["Plakar"]
end

Store["Kloset Store"]

CDB -->|"RMAN backup"| Staging --> Plakar --> Store
{{< /mermaid >}}
<!-- prettier-ignore-end -->

#### Restore flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR

Store["Kloset Store"]

subgraph Server["Database server"]
  Plakar["Plakar"]
  Staging["Staging directory"]
  CDB["Oracle CDB"]
end

Store --> Plakar --> Staging -->|"RMAN restore & recover"| CDB
{{< /mermaid >}}
<!-- prettier-ignore-end -->

### Shared configuration

The same options apply to the source and destination connectors.

| Option        | Required | Description                                                                                                                                     |
| ------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `location`    | Yes      | `oracle://` followed by the host. RMAN ignores the host and connects to the local instance.                                                     |
| `sid`         | Yes      | The `ORACLE_SID` of the container database.                                                                                                     |
| `oracle_home` | No       | The `ORACLE_HOME` RMAN runs with. Defaults to the one in the environment.                                                                       |
| `rman_path`   | No       | The path to the `rman` command. Defaults to `bin/rman` in `oracle_home` when it is set, `rman` in `$PATH` otherwise.                            |
| `backup_dir`  | No       | The directory backups and restores stage the RMAN backup pieces in. Defaults to the system temporary directory.                                 |
| `nfs_mount`   | No       | Linux only. An NFS share mounted on the database server, used instead of `backup_dir`. See [Staging on an NFS share](#staging-on-an-nfs-share). |

### Destination configuration

The following extra options are available to the destination connector.

| Option       | Required          | Description                                                                                                                                                                          |
| ------------ | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `mode`       | Yes               | `snapshot` restores the CDB as of the snapshot, `latest` recovers it to the last commit, and `clone` restores it as a new database. See [How a restore works](#how-a-restore-works). |
| `clone_name` | With `mode=clone` | The name of the new database, up to 8 letters, digits or underscores. See [Cloning a database](#cloning-a-database).                                                                 |
| `clone_dest` | With `mode=clone` | An absolute path the database's OS user can write to, under which the clone's files go.                                                                                              |

### Example

Back up a container database:

```bash
# Configure the database as a backup source
$ plakar source add orcl location=oracle://localhost sid=ORCLCDB oracle_home=/opt/oracle/product/19c/dbhome_1 backup_dir=/var/lib/plakar/rman

# Back up the source to a Kloset store
$ plakar at /var/backups backup "@orcl"
```

Restore a snapshot:

```bash
# Configure a destination with the same ORACLE_SID
$ plakar destination add orcl location=oracle://localhost sid=ORCLCDB oracle_home=/opt/oracle/product/19c/dbhome_1 backup_dir=/var/lib/plakar/rman mode=snapshot

# Restore the snapshot, replacing the whole CDB
$ plakar at /var/backups restore -to "@orcl" <snapshot_id>
```

Clone a snapshot as a new database:

```bash
# Configure a destination on an instance with no database
$ plakar destination add orcltest location=oracle://localhost sid=ORCLTEST oracle_home=/opt/oracle/product/19c/dbhome_1 mode=clone clone_name=ORCLTEST clone_dest=/u02/oradata

# Restore the snapshot as the new database
$ plakar at /var/backups restore -to "@orcltest" <snapshot_id>
```

## Limitations

- RAC is not supported. A backup of a RAC database fails.
- A snapshot taken while the spfile was in ASM cannot be restored.
- RMAN never backs up the Transparent Data Encryption (TDE) keystore, and a
  restore of encrypted tablespaces needs it. A backup warns when the database
  has encrypted tablespaces. Back up the keystore separately.
- A snapshot holds every PDB of its CDB. When the PDBs of one CDB belong to
  different tenants, back the CDB up to a store that only people allowed to see
  every PDB can read.

## See also

- [Oracle Database in Plakar Control Plane](/docs/control-plane/resources/database/oracle)
- [Managing packages](../../guides/managing-packages)
