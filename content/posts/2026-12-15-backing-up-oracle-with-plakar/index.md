---
title: "Oracle Database backup is now free in Plakar Community"
seo_title: "Oracle Database Backup with RMAN, Now Free in Plakar Community"
summary:
  "Plakar's Oracle Database backup, first shipped in Plakar Control Plane, is
  now free in Plakar Community: the whole CDB through RMAN, encrypted and
  deduplicated in a store you own."
slug: "backing-up-oracle-with-plakar"
date: "2026-12-15T00:00:00+14:00"
authors:
  - "victor"
tags:
  - integration
  - oracle
  - rman
  - database
  - backup
category: "technology"
featured-scope:
  - header
---

**TL;DR:**

> Our Oracle Database integration, which first shipped in
> [Plakar Control Plane](/docs/control-plane/resources/database/oracle/), is now
> free for everyone in Plakar Community (OSS). It drives RMAN on the database
> server, backs up the whole CDB, then encrypts and deduplicates it into a
> Kloset store you own. A restore rebuilds the CDB as of the snapshot, or
> recovers it to the last commit.

## The issue with Oracle's Recovery Manager

After [PostgreSQL](/integrations/postgres/),
[MySQL and MariaDB](/integrations/mysql/), [SQL Server](/integrations/mssql/),
[MongoDB](/integrations/mongodb/) and [SQLite](/integrations/sqlite/), many DBAs
will be happy to see Oracle joining the list of Plakar database integrations
available for free.

If you have used Oracle before, you know that RMAN, Oracle's Recovery Manager,
already does the job of reading the database and backing it up on a disk next to
the database. That said, there are issues with that approach:

1. The database is in the same blast radius in case of an attack
2. The encryption is optional (literally available as an Advanced Security
   Option)

## RMAN reads, Plakar keeps

Plakar runs on the database server and starts RMAN locally, as SYSDBA, with OS
authentication, so there is no password in the config. You choose in the config
where RMAN stages the backup pieces: a local directory (`backup_dir`), or an NFS
share (`nfs_mount`) if the server is short on disk.

Plakar chunks them, keeps only the chunks it has not seen before, compresses and
encrypts them into a
[Kloset store](/posts/2025-04-29/kloset-the-immutable-data-store/), then deletes
the staging directory.

![Plakar backs up an Oracle CDB through RMAN and a staging directory or NFS share into a Kloset store](oracle-backup-flow.png)

Plakar backs up the whole CDB: every PDB, the spfile, the control file and every
archived log written during the backup. A PDB cannot be restored anywhere else
without its CDB, so each snapshot holds everything needed to rebuild the
database, on the same server or a new one.

Deduplication comes from one RMAN setting. By default RMAN mixes blocks from
several datafiles into each piece, in an order that changes from run to run, so
two backups of the same data look different. Plakar asks for one datafile per
piece (`FILESPERSET 1`). On a 3 GB test database, the backup after a 1% change
adds roughly 160 MB to the store, against roughly 600 MB without it.

### Three ways back: snapshot, latest, clone

A restore always asks for a mode, so nothing destructive happens by default:

- `mode=snapshot` rebuilds the whole CDB as of the snapshot, on the same server
  or a new one with the same Oracle release and `ORACLE_SID`. It checks the DBID
  before it overwrites anything.
- `mode=latest` puts the snapshot's datafiles back and replays every log written
  since. Nothing committed is lost.
- `mode=clone`, experimental, builds a separate database for a test copy or a
  disaster recovery rehearsal.

### What it does not do (yet)

The database must run in ARCHIVELOG mode. RAC is not supported, a snapshot taken
with the spfile in ASM cannot be restored yet, and the TDE keystore is not in
the snapshot, so back it up on its own.

## Try it on your own CDB

The Oracle integration is free in Plakar Community.
[Download Plakar](/download/) on the database server and add Plakar's user to
the `dba` and `oinstall` groups. Then install the package, give RMAN a staging
directory and back up the CDB:

```sh
$ plakar login
$ plakar pkg add oracle
$ install -d -o plakar -g oinstall -m 2770 /var/lib/plakar/rman
$ plakar source add orcl location=oracle://localhost sid=ORCLCDB \
    oracle_home=$ORACLE_HOME backup_dir=/var/lib/plakar/rman
$ plakar at /var/backups create
$ plakar at /var/backups backup "@orcl"
```

Restore it to the last commit:

```sh
$ plakar destination add orcl location=oracle://localhost sid=ORCLCDB \
    oracle_home=$ORACLE_HOME backup_dir=/var/lib/plakar/rman mode=latest
$ plakar at /var/backups restore -to "@orcl" <snapshot_id>
```

The NFS setup, cloning and every option are in the
[Oracle docs](/docs/community/main/integrations/oracle/).

Shoutout to Quentin Vigand and Paul Oostenrijk for building it. Feel free to
share feedback with them on [Discord](https://discord.gg/uuegtnF2Q5) and
[GitHub](https://github.com/PlakarKorp/plakar/issues).
