---
title: "Plakar vs Duplicati"
slug: "duplicati"
description:
  "Plakar vs Duplicati: open source Plakar compared with Duplicati 2.4.1.2. A
  file backup client with a GUI, or application-aware sources. Dated sources."
summary:
  "Duplicati is a file backup client with a web UI, tray icon and scheduler;
  Plakar adds application-aware sources and deduplication across hosts."
track: "oss"
plakar_product: "Plakar"
plakar_version: "Plakar 1.1.8"
competitor: "Duplicati"
competitor_short: "Duplicati"
competitor_version: "2.4.1.2"
verified: "2026-12-18"
secondary_cta_label: "Install Plakar"
secondary_cta_url: "/download/"
verdict:
  "Duplicati is a file backup client built for people who want a GUI: a web UI,
  a tray icon, a built-in scheduler and notifications on Windows, macOS and
  Linux, a long list of storage backends, and Hyper-V and SQL Server through VSS
  on Windows. It splits files into fixed-size blocks, deduplicates within one
  backup job and keeps a local database for each job. Plakar adds
  application-aware sources (VMware, Proxmox, OpenStack, Kubernetes, PostgreSQL,
  MySQL, MongoDB, Oracle), content-defined deduplication across every host that
  writes to a store, and restore into any destination. Pick Duplicati for
  scheduled file backups from desktops and small servers with a GUI. Pick Plakar
  when your sources are not just files."
highlights:
  - title: "Sources beyond files"
    text:
      "Duplicati backs up files and remote folders, plus Hyper-V and SQL Server
      through VSS on Windows. Plakar has connectors for VMware, Proxmox,
      OpenStack, Kubernetes, PostgreSQL, MySQL, MongoDB, SQL Server, Oracle,
      Windows VSS and cloud drives."
  - title: "Deduplication across hosts"
    text:
      "Duplicati cuts files into fixed-size blocks and shares them within one
      backup job, and each job needs its own destination folder. Plakar uses
      content-defined chunking (FastCDC) across every snapshot in a store, from
      any host."
  - title: "Restore into any destination"
    text:
      "A Plakar snapshot restores through a different connector than its source:
      a filesystem backup into S3, a Kubernetes namespace into another cluster.
      Duplicati restores files to a folder, Microsoft 365 and Google Workspace
      items to a tenant, and disks to a disk."
table:
  - section: "Architecture and licensing"
    rows:
      - capability: "Central management"
        hint: "How many machines can you see from one place?"
        plakar:
          {
            status: "partial",
            note:
              "Single binary, no agent. A web UI with plakar ui and plakar
              server for shared stores. Fleet management is Plakar Control
              Plane, a separate product.",
          }
        competitor:
          {
            status: "partial",
            note:
              "The Server or TrayIcon serves a web UI per machine. Duplicati
              Console, hosted at app.duplicati.com, monitors machines: free for
              two, Pro and Enterprise priced per machine. Central backup
              configurations, the Agent and SSO need Enterprise.",
          }
      - capability: "Open source engine and format"
        hint: "Can you read your backups without the project?"
        plakar:
          {
            status: "yes",
            note:
              "Plakar and its Kloset engine are ISC. Six connectors (VSS, SQL
              Server, Active Directory, VMware, Scaleway, Oracle) are closed
              source, free in Plakar Community.",
          }
        competitor:
          {
            status: "yes",
            note:
              "MIT since February 2024 (LGPL before). Microsoft 365, Google
              Workspace and, in 2.4.1.2, full-disk modules are source-available
              under a Duplicati Inc licence that requires a subscription in
              production.",
          }
      - capability: "Built-in UI and scheduler"
        plakar:
          {
            status: "partial",
            note:
              "Web UI with plakar ui to browse, diff and restore; backups start
              from the CLI. No scheduler. Docs use cron, systemd, launchd or
              Task Scheduler.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Web UI from the Server, plus a TrayIcon on Windows, macOS and
              Linux with desktop notifications. A built-in scheduler runs each
              backup on its own schedule.",
          }
  - section: "Storage engine and security"
    rows:
      - capability: "Deduplication scope"
        plakar:
          {
            status: "yes",
            note:
              "Content-defined chunking (FastCDC) across every snapshot in a
              store, from any host. Not across stores.",
          }
        competitor:
          {
            status: "partial",
            note:
              "Fixed-size blocks, 1 MiB by default, stored once per backup job.
              Each job needs its own destination folder. The block size cannot
              change after the first backup.",
          }
      - capability: "Encryption with keys you hold"
        plakar:
          {
            status: "yes",
            note:
              "AES-256-GCM-SIV, Argon2id, BLAKE3, on by default. Independently
              audited in 2025. Storage never sees keys.",
          }
        competitor:
          {
            status: "yes",
            note:
              "AES-256 in the AES Crypt file format by default, or GPG. On by
              default; turning it off for a remote destination asks for
              confirmation. A lost passphrase cannot be recovered.",
          }
      - capability: "Immutability"
        plakar:
          {
            status: "partial",
            note:
              "Relies on object lock on the storage backend. plakar server
              refuses deletes unless -allow-delete is set.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Object Lock (governance or compliance) on S3 and compatibles, B2,
              Azure Blob, GCS and Duplicati Storage with
              --remote-file-lock-duration. set-locks locks existing versions.",
          }
      - capability: "Multi-user access control"
        plakar:
          {
            status: "no",
            note:
              "No user accounts, RBAC or audit log in open source Plakar. Those
              live in Plakar Control Plane.",
          }
        competitor:
          {
            status: "no",
            note:
              "The local server has one password and no user accounts. The
              Console adds user management, and SSO with MFA on Enterprise.",
          }
  - section: "Workloads and integrations"
    rows:
      - capability: "Virtual machines"
        plakar:
          {
            status: "yes",
            note:
              "VMware vSphere (agentless, closed source, free in Plakar
              Community), Proxmox VE, OpenStack Nova and Cinder, KubeVirt. No
              Hyper-V.",
          }
        competitor:
          {
            status: "partial",
            note:
              "Hyper-V VMs on Windows through VSS, picked in the UI source tree.
              Full-disk backup of disks and partitions (proprietary module in
              2.4.1.2). No VMware, Proxmox or KubeVirt source.",
          }
      - capability: "Databases"
        plakar:
          {
            status: "yes",
            note:
              "PostgreSQL, MySQL/MariaDB, MongoDB and etcd are open connectors.
              SQL Server and Oracle (single-instance CDB through RMAN, every PDB
              included, no RAC) are closed source and free in Plakar
              Community.",
          }
        competitor:
          {
            status: "partial",
            note:
              "SQL Server on Windows through VSS, picked in the UI. A PostgreSQL
              source with restore into a database is in the 2.4.2 beta, not in
              2.4.1.2. Other databases need a --run-script-before script.",
          }
      - capability: "Windows VSS"
        plakar:
          {
            status: "yes",
            note:
              "Windows VSS connector, closed source, free in Plakar Community.",
          }
        competitor:
          {
            status: "yes",
            note:
              "On by default since 2.1.1.0 when the account has
              SeBackupPrivilege; --snapshot-policy=required enforces it.
              BackupRead as an alternative. LVM snapshots on Linux, APFS on
              macOS.",
          }
      - capability: "Kubernetes"
        plakar:
          {
            status: "yes",
            note:
              "Native connector for Kubernetes and OpenShift: resources, CSI
              snapshots, PVCs, KubeVirt VMs, namespace remapping, mTLS.",
          }
        competitor:
          {
            status: "no",
            note:
              "No Kubernetes source. The Docker images back up host files that
              you mount into the container.",
          }
      - capability: "Cloud drives and mail"
        plakar:
          {
            status: "partial",
            note:
              "Google Drive, OneDrive, Dropbox, iCloud, Proton Drive, Koofr,
              OpenDrive, IMAP mailboxes and Notion (beta). Microsoft 365 coming
              soon. No SharePoint backup.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Google Drive, OneDrive, Dropbox, Box and SharePoint as remote
              sources. Microsoft 365 and Google Workspace modules, free for five
              users, licensed in production. No IMAP source.",
          }
      - capability: "Storage targets"
        plakar:
          {
            status: "yes",
            note:
              "S3 and compatibles, Azure Blob, Google Cloud Storage, SFTP, OCI
              registry, supported rclone remotes, local disk. No tape.",
          }
        competitor:
          {
            status: "yes",
            note:
              "S3 and compatibles, Azure Blob, GCS, B2, SFTP, FTP, WebDAV, SMB,
              OpenStack object storage, rclone, Google Drive, OneDrive, Dropbox,
              Box, Storj, Duplicati Storage and more. No tape.",
          }
  - section: "Automation and restore"
    rows:
      - capability: "Policies and scheduling"
        plakar:
          {
            status: "partial",
            note:
              "Retention with plakar policy. No built-in scheduler. Run backups
              from cron or a systemd timer.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Built-in scheduler per backup. Retention by age, version count or
              bucket policy; the UI's smart backup retention keeps daily, weekly
              and monthly versions for a year.",
          }
      - capability: "API and infrastructure as code"
        plakar:
          {
            status: "partial",
            note:
              "JSON output, query language, local HTTP API behind plakar ui, Go
              SDK for connectors. No Terraform provider in open source Plakar.",
          }
        competitor:
          {
            status: "partial",
            note:
              "The server API behind the UI accepts access tokens from other
              tools, and ServerUtil scripts it. The Console has an integration
              API for machine status and alerts (Enterprise). No Terraform
              provider in the duplicati GitHub organization.",
          }
      - capability: "Restore anywhere"
        plakar:
          {
            status: "yes",
            note:
              "Any snapshot restores to any destination connector, for example a
              filesystem backup to S3 or a namespace into another cluster.",
          }
        competitor:
          {
            status: "partial",
            note:
              "Files restore to any folder on any machine, with only the
              destination and passphrase. Microsoft 365 and Workspace items
              restore into a tenant; full-disk backups to a disk or partition.",
          }
      - capability: "Verify and browse without restoring"
        plakar:
          {
            status: "yes",
            note:
              "plakar check verifies a snapshot without restoring. Mount it
              read-only, diff two snapshots, cat a single file, browse in the
              UI.",
          }
        competitor:
          {
            status: "yes",
            note:
              "After each backup, a sample of remote volumes is downloaded and
              checked; the test command checks more. Browse, search and compare
              versions in the UI or CLI. The CLI documents no mount command.",
          }
sections_intro:
  "Both tools encrypt on the client and deduplicate. These four points decide
  most Duplicati versus Plakar evaluations."
sections:
  - heading: "Files and Windows workloads, or application connectors"
    competitor_text:
      "Duplicati backs up files and folders on Windows, macOS and Linux, and
      reads remote sources such as an SFTP server, an S3 bucket, Google Drive or
      OneDrive directly. On Windows it lists Hyper-V machines and SQL Server
      databases in the source tree and reads them through a VSS snapshot, which
      needs the SE_BACKUP privilege. Microsoft 365 and Google Workspace are
      source-available modules that need a licence beyond five users. A
      PostgreSQL source arrives in the 2.4.2 beta. For anything else,
      --run-script-before runs a script you write and maintain."
    plakar_text:
      "Plakar treats sources as connectors. The same backup command works on a
      directory, a PostgreSQL database, a vSphere VM, a Kubernetes namespace or
      a Google Drive. The connector handles quiescing and the data format.
      Database connectors and VSS need the vendor tools on the host that runs
      the backup. Six connectors (VSS, SQL Server, Active Directory, VMware,
      Scaleway, Oracle) are closed source, free in Plakar Community. MongoDB,
      PostgreSQL, MySQL, Kubernetes, Proxmox and OpenStack are open."
    bullets:
      - "Duplicati: files, remote folders, Hyper-V and SQL Server through VSS,
        scripts for the rest"
      - "Plakar: Oracle Database through RMAN, a single-instance CDB with every
        PDB included (no RAC)"
      - "Plakar connectors are symmetric: a source can also be a restore
        destination"
  - heading: "Fixed blocks and a local database"
    competitor_text:
      "Duplicati splits each file into fixed-size blocks, 1 MiB by default, and
      stores each block once. Blocks are packed into zip volumes of 50 MB by
      default, then encrypted and uploaded. The block size cannot change after
      the first backup, and each backup job needs its own destination folder, so
      blocks are shared only within one job. A local database per job tracks
      every file, block and volume, so backups run without downloading anything.
      If that database is lost or corrupt, the docs say to delete it and run
      repair, which rebuilds it from the remote files and may take a while.
      Restores do not need it: Duplicati builds a temporary database from the
      remote files."
    plakar_text:
      "Plakar cuts data with content-defined chunking (FastCDC) and deduplicates
      across every snapshot in a store, from any host, but not between stores.
      Snapshots are content-addressed and tamper-evident, and plakar check
      verifies one without restoring it. Open source Plakar lists, verifies and
      restores every snapshot. Stores sync between any two backends with plakar
      sync."
    bullets:
      - "Duplicati: fixed-size blocks, one job per destination folder, block
        size set at the first backup"
      - "Duplicati: a local database per job, rebuilt from the remote files by
        repair when it is lost"
      - "Plakar: FastCDC chunking, deduplication across every host that writes
        to one store"
  - heading: "Open core on both sides"
    competitor_text:
      "Duplicati was LGPL until February 2024 and is MIT since. Duplicati Inc.,
      incorporated in March 2024, follows an open core model. Code in the
      repository's proprietary folder (Microsoft 365, Google Workspace and, in
      2.4.1.2, full-disk backup) is source-available under a Duplicati Inc
      licence that requires a subscription for production use. The 2.4.2 beta
      moves full-disk backup to MIT. Duplicati Console, hosted at
      app.duplicati.com, monitors machines for free up to two, with Pro and
      Enterprise plans priced per machine. Central backup configurations, the
      Agent and SSO need Enterprise."
    plakar_text:
      "Plakar, its Kloset engine and the SDK are ISC. Six connectors are closed
      source and free in Plakar Community with an account: Windows VSS, SQL
      Server, Active Directory, VMware, Scaleway and Oracle. Plakar Control
      Plane, a separate commercial product with a free plan, adds policies and
      access control. It is self-hosted and writes the same stores, so open
      source Plakar can always read them."
    bullets:
      - "Duplicati: MIT core; Microsoft 365, Google Workspace and (in 2.4.1.2)
        full-disk modules need a subscription in production"
      - "Plakar: ISC core; six closed connectors, free with a Plakar account"
      - "Duplicati Console is hosted at app.duplicati.com; Plakar Control Plane
        is self-hosted"
  - heading: "Where Duplicati is ahead today"
    competitor_text:
      "Duplicati ships a web UI, a tray icon and a built-in scheduler on
      Windows, macOS and Linux, with an MSI installer, a Windows service, a
      Synology package and Docker images. It reads files through VSS on Windows,
      LVM snapshots on Linux and APFS snapshots on macOS. Reports go out by
      email, HTTP, Telegram or XMPP. Object Lock is built in, with a set-locks
      command for existing versions, and optional PAR2 parity repairs damaged
      volumes. Volumes use the AES Crypt format, so third-party AES Crypt tools
      decrypt them, and a Python restore script with no .NET dependency ships in
      the repository. Microsoft 365 and Google Workspace backup works today. The
      community is much larger: about 15,300 GitHub stars and 200 contributors."
    plakar_text:
      "Plakar has no scheduler and no desktop app; the web UI runs with plakar
      ui. Immutability depends on the backend's object lock with no lock
      management in Plakar itself. Microsoft 365 backup is coming soon. The
      community is smaller (about 2,500 stars, 47 contributors), six connectors
      are closed, and the format has no reader outside the Plakar toolchain. If
      you back up files from Windows and Mac desktops and want a GUI with a
      scheduler, Duplicati is the simpler choice today."
choose_competitor:
  - "You back up files from Windows, macOS or Linux desktops and want a tray
    icon, a web UI and a scheduler with no cron."
  - "You run Hyper-V or SQL Server on Windows and a VSS backup picked in the UI
    is enough."
  - "You need Microsoft 365 or Google Workspace backup today, and a licence
    beyond five users is acceptable."
  - "You want backup volumes that AES Crypt tools and a Python script can read
    without the client."
  - "You want reports by email, HTTP, Telegram or XMPP, and a hosted console to
    watch your machines."
choose_plakar:
  - "You back up VMware, Proxmox, OpenStack, Kubernetes or databases such as
    PostgreSQL, MySQL, MongoDB or Oracle, and want connectors, not scripts."
  - "Several hosts write to one store and you want deduplication across all of
    them."
  - "You want to restore a snapshot into a different destination, not only onto
    a filesystem."
  - "You want an engine whose encryption was audited by an independent
    cryptographer."
  - "You want a control plane on your own infrastructure: Plakar Control Plane
    is self-hosted and writes stores that open source Plakar reads."
faq:
  - q: "Is Plakar a replacement for Duplicati?"
    a:
      "For file backups, both work. Plakar adds application-aware sources
      (VMware, Proxmox, OpenStack, Kubernetes, PostgreSQL, MySQL, MongoDB, SQL
      Server, Oracle, cloud drives), deduplication across hosts and restore into
      any destination. Duplicati adds a tray icon, a scheduler, notifications,
      Hyper-V through VSS, and Microsoft 365 and Google Workspace modules. Test
      both on your own data."
  - q: "Does Duplicati back up databases or VMs?"
    a:
      "On Windows, two cases: Hyper-V machines and SQL Server databases appear
      in the source tree and are read through a VSS snapshot, which needs the
      SE_BACKUP privilege (often Administrator or the Windows service). The
      2.4.2 beta adds a PostgreSQL source that runs pg_dump and restores into a
      database. There is no VMware, Proxmox or Kubernetes source. Other
      databases need a dump script run with --run-script-before."
  - q: "What happens if the Duplicati local database is lost?"
    a:
      "The backup itself is not affected. The database is a compact view of the
      remote files and can always be rebuilt: delete it and run repair, which
      the docs say may take a while. Log messages and remote volume hashes are
      lost in a rebuild. A restore does not need the database: a direct restore
      needs only the destination and the passphrase. If remote volumes are
      damaged, the RecoveryTool downloads, indexes and restores what it can."
  - q: "Does Plakar have a scheduler like Duplicati?"
    a:
      "No. Plakar sets retention with plakar policy but does not run backups on
      a timer. The docs use cron, systemd timers, launchd or Windows Task
      Scheduler. Duplicati's server runs each backup on its own schedule.
      Scheduling with SLA policies is part of Plakar Control Plane."
  - q: "Is Duplicati open source?"
    a:
      "The client is MIT, after LGPL until February 2024. Code in the
      repository's proprietary folder is source-available under a Duplicati Inc
      licence: Microsoft 365 and Google Workspace backup (free for five users
      for testing, a licence in production) and, in 2.4.1.2, full-disk backup,
      which the 2.4.2 beta moves to MIT. Plakar, the Kloset engine and the SDK
      are ISC; six connectors are closed source and free in Plakar Community."
  - q: "Can I read Duplicati or Plakar backups without the tool?"
    a:
      "Duplicati does better here. Its volumes are zip files, encrypted in the
      AES Crypt format by default, so any AES Crypt tool decrypts them, and the
      repository ships a Python restore script that needs no .NET. Plakar has no
      third-party reader for the Kloset format. You get an ISC-licensed engine,
      a Go SDK and ptar portable archives, and open source Plakar reads every
      store."
  - q: "How mature is Plakar compared with Duplicati?"
    a:
      "Plakar's repository dates from March 2021 and version 1.0 shipped in May
      2025, after an independent review of its cryptography in February 2025.
      Version 1.1 followed in June 2026. Duplicati's GitHub repository dates
      from August 2014 and its community is larger, and if a long public track
      record is your first criterion it is the safer pick today. Plakar's answer
      is proof over promises: check any snapshot without restoring, read the
      code, read the review."
sources:
  - label: "Introducing Plakar v1.0 (May 2025)"
    url: "https://www.plakar.io/posts/2025-05-01/introducing-plakar-v1.0-to-redefine-open-source-data-protection-with-3m-funding/"
  - label: "Duplicati repository on GitHub (licence, stars, contributors)"
    url: "https://github.com/duplicati/duplicati"
  - label: "Duplicati 2.4.1.2 stable release notes"
    url: "https://github.com/duplicati/duplicati/releases/tag/v2.4.1.2_stable_2026-11-30"
  - label: "Duplicati 2.4.0.0 release notes (full-disk module, proprietary)"
    url: "https://github.com/duplicati/duplicati/releases/tag/v2.4.0.0_stable_2026-09-03"
  - label: "Duplicati 2.4.2.0 beta release notes (PostgreSQL, full-disk to MIT)"
    url: "https://github.com/duplicati/duplicati/releases/tag/v2.4.2.0_beta_2026-12-05"
  - label: "Duplicati 2.4.1.2 LICENSE (MIT, proprietary folder clause)"
    url: "https://github.com/duplicati/duplicati/blob/v2.4.1.2_stable_2026-11-30/LICENSE"
  - label: "Duplicati 2.4.1.2 proprietary folder and its licence"
    url: "https://github.com/duplicati/duplicati/tree/v2.4.1.2_stable_2026-11-30/proprietary"
  - label: "Duplicati licence change from LGPL to MIT (February 2024)"
    url: "https://github.com/duplicati/duplicati/commit/40dd3c6816b54aed13073e2a4d9895150a21d6ec"
  - label: "Duplicati Inc and open source"
    url: "https://docs.duplicati.com/duplicati-programs/license/duplicati-inc-and-open-source"
  - label: "Duplicati installation"
    url: "https://docs.duplicati.com/getting-started/installation"
  - label: "Duplicati package options (Windows, Linux, macOS, Synology)"
    url: "https://docs.duplicati.com/installation-details/package-options"
  - label: "Duplicati, choosing a type (TrayIcon, Server, Agent)"
    url: "https://docs.duplicati.com/platform-specific-guides/choosing-duplicati-type"
  - label: "Duplicati, set up a backup in the UI (encryption, scheduler)"
    url: "https://docs.duplicati.com/getting-started/set-up-a-backup-in-the-ui"
  - label: "Duplicati architecture premises (fixed-size blocks, local database)"
    url: "https://docs.duplicati.com/technical-details/architecture-premises"
  - label: "Duplicati, how backup works (verification after backup)"
    url: "https://docs.duplicati.com/technical-details/understanding-backup/how-backup-works"
  - label: "Duplicati backup size parameters (block size)"
    url: "https://docs.duplicati.com/technical-details/understanding-backup/backup-size-parameters"
  - label: "Duplicati 2.4.1.2 default block and volume sizes"
    url: "https://github.com/duplicati/duplicati/blob/v2.4.1.2_stable_2026-11-30/Duplicati/Library/Main/Options.cs"
  - label: "Duplicati encryption algorithms (AES Crypt, GPG)"
    url: "https://docs.duplicati.com/technical-details/understanding-backup/encryption-algorithms"
  - label: "Duplicati 2.4.1.2 AES-256 module description"
    url: "https://github.com/duplicati/duplicati/blob/v2.4.1.2_stable_2026-11-30/Duplicati/Library/Encryption/Strings.cs"
  - label: "Duplicati, the local database (repair and recreate)"
    url: "https://docs.duplicati.com/database-and-storage/the-local-database"
  - label: "Duplicati, restoring files (direct restore from backup files)"
    url: "https://docs.duplicati.com/getting-started/restoring-files"
  - label: "Duplicati disaster recovery (Python script, RecoveryTool)"
    url: "https://docs.duplicati.com/technical-details/understanding-restore/disaster-recovery"
  - label: "Duplicati RecoveryTool"
    url: "https://docs.duplicati.com/duplicati-programs/command-line-interface-cli-1/recoverytool"
  - label: "Duplicati 2.4.1.2 Python restore script"
    url: "https://github.com/duplicati/duplicati/tree/v2.4.1.2_stable_2026-11-30/Tools/Commandline/RestoreFromPython"
  - label: "Duplicati, encrypting and decrypting files (AES Crypt tools)"
    url: "https://docs.duplicati.com/using-tools/encrypting-and-decrypting-files"
  - label: "Duplicati with Windows (VSS, BackupRead)"
    url: "https://docs.duplicati.com/platform-specific-guides/using-duplicati-with-windows"
  - label: "Duplicati Hyper-V backup"
    url: "https://docs.duplicati.com/platform-specific-guides/using-duplicati-with-windows/hyper-v-backup"
  - label: "Duplicati MSSQL backup"
    url: "https://docs.duplicati.com/platform-specific-guides/using-duplicati-with-windows/mssql-backup"
  - label: "Duplicati Snapshots tool (LVM, APFS)"
    url: "https://docs.duplicati.com/duplicati-programs/command-line-interface-cli-1/snapshots"
  - label: "Duplicati PostgreSQL backup and restore"
    url: "https://docs.duplicati.com/automation-and-integration/postgresql-backup-and-restore"
  - label: "Duplicati full-disk backup and restore"
    url: "https://docs.duplicati.com/automation-and-integration/full-disk-backup-and-restore"
  - label: "Duplicati Microsoft 365 backup and restore (licensing)"
    url: "https://docs.duplicati.com/automation-and-integration/office-365-backup-and-restore"
  - label: "Duplicati Google Workspace backup and restore (licensing)"
    url: "https://docs.duplicati.com/automation-and-integration/google-workspace-backup-and-restore"
  - label: "Duplicati remote sources"
    url: "https://docs.duplicati.com/configuration-and-management/remote-sources"
  - label: "Duplicati scripts (run-script-before)"
    url: "https://docs.duplicati.com/automation-and-integration/scripts"
  - label: "Duplicati from Docker"
    url: "https://docs.duplicati.com/platform-specific-guides/using-duplicati-from-docker"
  - label: "Duplicati destination overview"
    url: "https://docs.duplicati.com/backup-destinations/destination-overview"
  - label: "Duplicati remote file locking (Object Lock, set-locks)"
    url: "https://docs.duplicati.com/security-and-secrets/using-remote-file-locking"
  - label: "Duplicati retention settings"
    url: "https://docs.duplicati.com/configuration-and-management/retention-settings"
  - label: "Duplicati parity error correction (PAR2)"
    url: "https://docs.duplicati.com/database-and-storage/parity-error-correction"
  - label: "Duplicati, sending reports"
    url: "https://docs.duplicati.com/monitoring-and-notifications/sending-reports-via-email"
  - label: "Duplicati command line interface (commands, --no-encryption)"
    url: "https://docs.duplicati.com/duplicati-programs/command-line-interface-cli"
  - label: "Duplicati server authentication model (no user accounts)"
    url: "https://docs.duplicati.com/technical-details/server-authentication-model"
  - label: "Duplicati ServerUtil"
    url: "https://docs.duplicati.com/duplicati-programs/command-line-interface-cli-1/serverutil"
  - label: "Duplicati Console overview (plans, central configurations)"
    url: "https://docs.duplicati.com/duplicati-console/using-the-duplicati-console"
  - label: "Duplicati Console single sign-on (Enterprise)"
    url: "https://docs.duplicati.com/duplicati-console/single-sign-on-sso"
  - label: "Duplicati Console integration API (Enterprise)"
    url: "https://docs.duplicati.com/duplicati-console/integrations/integration-api"
  - label: "Duplicati pricing (Console plans, Microsoft 365 and Workspace)"
    url: "https://duplicati.com/pricing"
  - label: "Duplicati GitHub organization"
    url: "https://github.com/duplicati"
  - label: "Plakar Oracle Database integration"
    url: "https://www.plakar.io/docs/community/main/integrations/oracle/"
  - label: "Plakar integrations list"
    url: "https://www.plakar.io/integrations/"
  - label: "Plakar repository on GitHub (licence, stars, releases)"
    url: "https://github.com/PlakarKorp/plakar"
  - label: "Plakar cryptography review by Jean-Philippe Aumasson (2025)"
    url: "https://www.plakar.io/posts/2025-02-28/audit-of-plakar-cryptography/"
---
