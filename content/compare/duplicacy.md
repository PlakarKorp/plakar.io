---
title: "Plakar vs Duplicacy"
slug: "duplicacy"
description:
  "Plakar vs Duplicacy: open source Plakar compared with Duplicacy CLI 3.3.1 and
  Web Edition 1.8.3. Lock-free dedup, licensing and sources, with dated
  sources."
summary:
  "Duplicacy shares one storage across computers without locks; Plakar is open
  source, encrypts by default and adds application-aware sources."
track: "oss"
plakar_product: "Plakar"
plakar_version: "Plakar 1.1.8"
competitor: "Duplicacy"
competitor_short: "Duplicacy"
competitor_version: "CLI 3.3.1, Web Edition 1.8.3"
verified: "2026-12-18"
secondary_cta_label: "Install Plakar"
secondary_cta_url: "/download/"
verdict:
  "Duplicacy is built around lock-free deduplication: many computers back up
  into one storage and share chunks, with no lock and no chunk database. It is
  source available, not open source. The CLI is free for personal use and $50
  per computer per year for commercial backups, and the paid Web Edition adds a
  scheduler and a dashboard. Plakar also deduplicates across every host that
  writes to a store. It is ISC licensed, encrypts by default, and adds
  application-aware sources (VMs, databases, Kubernetes) and restore into any
  destination. Pick Duplicacy to back up files from several computers into one
  cloud storage with a GUI. Pick Plakar when your sources are not just files, or
  when the engine must be open source."
highlights:
  - title: "Open source, not source available"
    text:
      "The Duplicacy CLI source is on GitHub under its own licence: free for
      personal use, $50 per computer per year for commercial backups. Plakar and
      its Kloset engine are ISC, free for any use. Six connectors are closed
      source, free in Plakar Community."
  - title: "Sources beyond files"
    text:
      "Duplicacy backs up a directory, with VSS on Windows and APFS snapshots on
      macOS. Plakar has connectors for VMware, Proxmox, OpenStack, Kubernetes,
      PostgreSQL, MySQL, MongoDB, SQL Server, Oracle, Windows VSS and cloud
      drives."
  - title: "Encrypted by default, audited"
    text:
      "Duplicacy encrypts a storage only when you ask for it at init. Plakar
      encrypts every store by default. Its cryptographic design
      (AES-256-GCM-SIV, Argon2id, BLAKE3) was audited by an independent
      cryptographer in February 2025, before version 1.0."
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
              "Single CLI binary. The paid Web Edition runs on each computer and
              manages that computer's backups and schedules. Its dashboard
              charts storage use from check jobs. No console across computers.",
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
            status: "partial",
            note:
              "Source available, not open source. The CLI is on GitHub under the
              Duplicacy licence: free for personal use, paid for commercial
              backups. Restore never needs a licence. Design and snapshot format
              documented in the wiki.",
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
            status: "partial",
            note:
              "None in the CLI. The Web Edition, a separate paid download with a
              30-day trial, adds a web UI, a dashboard and schedules for backup,
              check, copy and prune jobs.",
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
            status: "yes",
            note:
              "Variable-size chunks, each stored as its own file named by its
              hash, with no chunk database. Many computers back up to one
              storage and share chunks without locks. Not across storages.",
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
            status: "partial",
            note:
              "Opt-in with init -e. AES-GCM, keys derived from the storage
              password with PBKDF2 (16,384 iterations by default). Optional RSA
              public key: restores need the private key, backups do not.",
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
            status: "no",
            note:
              "Chunk files are written once and never modified, but prune
              renames and deletes them. No Object Lock or append-only setting in
              the CLI or its docs.",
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
              "No user accounts or roles. The Web Edition has one administration
              password for all its pages. No MFA or audit log.",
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
            status: "no",
            note:
              "No VM sources. Vertical Backup, a separate edition of Duplicacy
              for VMware ESXi, backs up virtual machine files.",
          }
      - capability: "Databases"
        plakar:
          {
            status: "yes",
            note:
              "PostgreSQL, MySQL/MariaDB, MongoDB and etcd are open connectors.
              SQL Server and Oracle (single instance, no RAC) are closed source
              and free in Plakar Community.",
          }
        competitor:
          {
            status: "partial",
            note:
              "No database connectors and no stdin input. Dump the database into
              the backed-up directory from a pre-backup script you write and
              maintain.",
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
              "backup -vss reads from a Volume Shadow Copy on Windows and from
              an APFS snapshot on macOS. Not available on Linux.",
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
            note: "No Kubernetes connector, operator or data mover.",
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
            status: "no",
            note:
              "No SaaS sources. Google Drive, OneDrive and Dropbox are storage
              targets only.",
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
              "Local disk, SFTP, SMB, S3 and compatibles (Wasabi, MinIO,
              StorageGRID), Azure, GCS, B2, Google Drive, OneDrive, Dropbox,
              Storj, Swift, WebDAV, File Fabric. All built in. No tape.",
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
            status: "partial",
            note:
              "Retention with prune -keep n:m, for example one revision every 7
              days after 30 days. No scheduler in the CLI; the paid Web Edition
              schedules backup, check, copy and prune jobs.",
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
            status: "no",
            note:
              "No API, no Terraform provider and no JSON output in the CLI.
              Documented exit codes and pre and post command scripts. The Web
              Edition can send a JSON backup report over HTTP.",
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
              "File-level restore into the backed-up directory, or into a new
              directory initialized with the same backup ID on any computer. The
              Web Edition picks a destination folder.",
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
              "check confirms every chunk exists; -chunks downloads and verifies
              each chunk once, -files hashes every file. list -files, cat, diff
              and history read a snapshot. No mount command.",
          }
sections_intro:
  "Both tools let many computers share one deduplicated storage. These four
  points decide most Duplicacy versus Plakar evaluations."
sections:
  - heading: "Many computers, one storage, no locks"
    competitor_text:
      "Duplicacy stores every chunk as its own file, named by its hash, with no
      chunk database and no lock. Computers that never talk to each other back
      up to the same storage and skip chunks another one already uploaded. The
      cost shows up in prune, which works in two steps. It first renames
      unreferenced chunks into fossils. A later run deletes them only once every
      backup ID has a new snapshot, and IDs with no backup in 7 days are
      ignored. The docs ask you to run prune from one place, to run check after
      an initial backup or one longer than 7 days, and to use -exclusive only
      when no backup is running anywhere."
    plakar_text:
      "Plakar also deduplicates across every snapshot in a store, from any host,
      with content-defined chunking (FastCDC), and not between two stores. It
      coordinates writers with locks instead. Backups take a shared lock, so
      several run in parallel on one store. plakar maintenance takes an
      exclusive lock, so it never runs during a backup. Space comes back in two
      steps too: plakar rm marks a snapshot deleted, then maintenance marks
      unreferenced chunks and removes them after a 7-day grace period."
    bullets:
      - "Duplicacy: lock-free, prune in two steps, designed for one prune
        instance per storage"
      - "Plakar: shared locks for backups, an exclusive lock for maintenance, a
        7-day grace period"
      - "Duplicacy publishes its own benchmark against restic, Attic and
        duplicity; there is no independent head-to-head with Plakar"
  - heading: "Source available is not open source"
    competitor_text:
      "Duplicacy's CLI source is on GitHub under the Duplicacy licence, which is
      not an open source licence. It is free for personal use and for a
      commercial trial. Commercial backups need a CLI licence at $50 per
      computer per year, and the CLI does not check for one. Restore, check,
      copy and prune never need a licence, and you may modify and redistribute
      the code under the same terms. The GitHub repository holds the CLI only.
      The Web Edition costs $20 for a first personal computer and $10 for each
      additional one in the first year ($5 and $2 in later years), or $50 per
      commercial computer per year."
    plakar_text:
      "Plakar and its Kloset engine are ISC, free for any use, personal or
      commercial. Six connectors (VSS, SQL Server, Active Directory, VMware,
      Scaleway, Oracle) are closed source and free in Plakar Community, which
      needs a free login. Pre-built packages need the same login, or a build
      from source for the open ones. Plakar Control Plane, a separate commercial
      product with a free plan, writes the same stores, so open source Plakar
      can always read them."
    bullets:
      - "Duplicacy CLI: free for personal use, $50 per computer per year for
        commercial backups"
      - "Duplicacy Web Edition: paid, with a 30-day trial; restore, check, copy
        and prune need no licence"
      - "Plakar: ISC engine and format, six closed connectors free in Plakar
        Community"
  - heading: "Files only, or application-aware sources"
    competitor_text:
      "Duplicacy backs up a directory, which it calls a repository, with include
      and exclude filters. On Windows, backup -vss reads from a Volume Shadow
      Copy; on macOS it uses an APFS snapshot. There is no stdin input, so a
      database dump has to land in the directory first, from a pre-backup script
      you write and keep working on every host. For VMs, Vertical Backup is a
      separate edition of Duplicacy for VMware ESXi. There is nothing for
      Kubernetes or SaaS applications."
    plakar_text:
      "Plakar treats sources as connectors. The same backup command works on a
      directory, a PostgreSQL database, an Oracle database through RMAN, a
      vSphere VM, a Kubernetes namespace or a Google Drive. The connector
      handles quiescing and the data format. Database connectors and VSS need
      the vendor tools on the host that runs the backup. Five of the source
      connectors (VSS, SQL Server, Active Directory, VMware, Oracle) are closed
      source, free in Plakar Community. MongoDB, PostgreSQL, MySQL, Kubernetes,
      Proxmox and OpenStack are open."
    bullets:
      - "Duplicacy: one directory per backup ID, plus pre and post command
        scripts"
      - "Plakar: connectors for VMs, databases, Kubernetes and cloud drives, all
        usable with open source Plakar"
      - "Plakar connectors are symmetric: a source can also be a restore
        destination"
  - heading: "Where Duplicacy is ahead today"
    competitor_text:
      "Duplicacy's lock-free design is documented in its wiki and in a paper
      accepted by IEEE Transactions on Cloud Computing. Every storage backend,
      SMB, Storj, Google Drive, OneDrive and Dropbox included, is built into one
      binary with no package step. Erasure coding (since 2.7.0) rebuilds damaged
      chunks. With an RSA key, backups need only the public key and restores
      need the private key. The storage password changes in place. The Web
      Edition adds a dashboard, schedules, email notifications and HTTPS with
      Let's Encrypt, on Windows, macOS, Linux, FreeBSD, QNAP and Synology. The
      community is larger: about 5,700 GitHub stars and 50 contributors."
    plakar_text:
      "Plakar has no scheduler and no desktop app; the web UI runs with plakar
      ui. A store passphrase can only be changed by syncing to a new store.
      Immutability depends on the backend's object lock with no lock management
      in Plakar itself. The community is smaller (about 2,500 stars, 47
      contributors), six connectors are closed, and the format has no reader
      outside the Plakar toolchain. If you back up files from several computers
      into one cloud storage and want a GUI with a scheduler, Duplicacy is the
      simpler choice today."
choose_competitor:
  - "You back up files from several computers into one cloud storage and want
    them to share chunks without locks."
  - "You want every storage backend, SMB, Google Drive and OneDrive included, in
    one binary with no package step."
  - "You want a GUI with schedules, a dashboard and email notifications, and a
    licence per computer is fine."
  - "You want erasure coding against damaged chunks, or an RSA key so backup
    hosts cannot restore file contents."
  - "You want a storage password you can change in place."
choose_plakar:
  - "You want an open source engine and format, free for commercial use with no
    per-computer licence."
  - "You back up VMs, databases or Kubernetes and do not want to maintain
    scripts per host."
  - "You want encryption on by default, with a design audited by an independent
    cryptographer."
  - "You want to restore a snapshot into a different destination, not only into
    a directory."
  - "You want to mount a snapshot read-only, or carry it offline as one ptar
    archive."
faq:
  - q: "Is Plakar a replacement for Duplicacy?"
    a:
      "For file backups from several computers into one storage, both work.
      Plakar adds application-aware sources (VMware, Proxmox, OpenStack,
      Kubernetes, PostgreSQL, MySQL, MongoDB, SQL Server, Oracle, cloud drives),
      restore into any destination, encryption by default and an ISC licence.
      Duplicacy adds lock-free sharing of one storage, erasure coding, RSA
      encryption and, in the paid Web Edition, a scheduler and a dashboard. Test
      both on your data: Duplicacy publishes its own benchmarks, but there is no
      independent head-to-head."
  - q: "Is Duplicacy open source?"
    a:
      "No. The CLI source is on GitHub under the Duplicacy licence. It is free
      for personal use and a commercial trial; commercial backups need a licence
      at $50 per computer per year. Restore, check, copy and prune are free for
      everyone, and you may modify and redistribute the code under the same
      terms. That makes it source available, not open source. The GitHub
      repository holds the CLI, not the Web Edition."
  - q: "How does deduplication compare?"
    a:
      "Both use content-defined chunking and deduplicate across every host that
      writes to one storage, but not between storages. Duplicacy stores each
      chunk as its own file and needs no lock; its prune deletes a chunk only
      after every active backup ID has made a new snapshot. Duplicacy compresses
      with LZ4 by default, or zstd since CLI 3.2.0; Plakar uses LZ4. Measure the
      dedup ratio of both on your own data."
  - q: "Does Duplicacy back up databases or VMs?"
    a:
      "Not natively. Duplicacy backs up a directory. A pre-backup script can
      dump a database into that directory first, and backup -vss gives
      consistent reads on Windows and on macOS with APFS. VMware ESXi VMs are
      covered by Vertical Backup, a separate edition. There is no Kubernetes or
      SaaS source."
  - q: "Does Plakar have a scheduler like the Duplicacy Web Edition?"
    a:
      "No. Plakar sets retention with plakar policy but does not run backups on
      a timer. The docs use cron, systemd timers, launchd or Windows Task
      Scheduler. The Duplicacy CLI has no scheduler either; the paid Web Edition
      schedules backup, check, copy and prune jobs. Scheduling with SLA policies
      is part of Plakar Control Plane."
  - q: "How mature is Plakar compared with Duplicacy?"
    a:
      "Duplicacy's repository dates from February 2016. CLI 3.2.5 shipped in May
      2025, 3.3.0 in October 2026 and 3.3.1 in November 2026; Web Edition 1.8.3
      is the current GUI. Plakar's repository dates from March 2021 and version
      1.0 shipped in May 2025, after an independent review of its cryptography
      in February 2025. Version 1.1 followed in June 2026. Duplicacy has a
      longer public track record, and if that is your first criterion it is the
      safer pick today. Plakar's answer is proof over promises: check any
      snapshot without restoring, read the code, read the review."
sources:
  - label: "Introducing Plakar v1.0 (May 2025)"
    url: "https://www.plakar.io/posts/2025-05-01/introducing-plakar-v1.0-to-redefine-open-source-data-protection-with-3m-funding/"
  - label: "Duplicacy repository on GitHub (README, stars, Vertical Backup)"
    url: "https://github.com/gilbertchen/duplicacy"
  - label: "Duplicacy licence"
    url: "https://github.com/gilbertchen/duplicacy/blob/master/LICENSE.md"
  - label: "Duplicacy licences and prices"
    url: "https://duplicacy.com/buy.html"
  - label: "Duplicacy Web Edition download (1.8.3, 30-day trial)"
    url: "https://duplicacy.com/download.html"
  - label: "Duplicacy Web Edition user guide"
    url: "https://duplicacy.com/guide.html"
  - label: "Duplicacy CLI 3.3.1 release notes"
    url: "https://github.com/gilbertchen/duplicacy/releases/tag/v3.3.1"
  - label: "Duplicacy CLI 3.3.0 release notes"
    url: "https://github.com/gilbertchen/duplicacy/releases/tag/v3.3.0"
  - label: "Duplicacy CLI 3.2.5 release notes"
    url: "https://github.com/gilbertchen/duplicacy/releases/tag/v3.2.5"
  - label: "Duplicacy CLI 3.2.0 release notes (Samba, zstd)"
    url: "https://github.com/gilbertchen/duplicacy/releases/tag/v3.2.0"
  - label: "Duplicacy CLI 3.3.1 command definitions"
    url: "https://github.com/gilbertchen/duplicacy/blob/v3.3.1/duplicacy/duplicacy_main.go"
  - label: "Duplicacy CLI 3.3.1 chunk compression (LZ4 default, zstd)"
    url: "https://github.com/gilbertchen/duplicacy/blob/v3.3.1/src/duplicacy_chunk.go"
  - label: "Duplicacy wiki, command reference"
    url: "https://github.com/gilbertchen/duplicacy/wiki"
  - label: "Duplicacy wiki, lock-free deduplication"
    url: "https://github.com/gilbertchen/duplicacy/wiki/Lock-Free-Deduplication"
  - label: "Duplicacy wiki, prune (two-step fossil collection)"
    url: "https://github.com/gilbertchen/duplicacy/wiki/prune"
  - label: "Duplicacy wiki, encryption"
    url: "https://github.com/gilbertchen/duplicacy/wiki/Encryption"
  - label: "Duplicacy wiki, RSA encryption"
    url: "https://github.com/gilbertchen/duplicacy/wiki/RSA-encryption"
  - label: "Duplicacy wiki, erasure coding"
    url: "https://github.com/gilbertchen/duplicacy/wiki/Erasure-coding"
  - label: "Duplicacy wiki, storage backends"
    url: "https://github.com/gilbertchen/duplicacy/wiki/Storage-Backends"
  - label: "Duplicacy wiki, backup (VSS and APFS snapshots)"
    url: "https://github.com/gilbertchen/duplicacy/wiki/backup"
  - label: "Duplicacy wiki, restore"
    url: "https://github.com/gilbertchen/duplicacy/wiki/restore"
  - label: "Duplicacy wiki, quick start (restore on another computer)"
    url: "https://github.com/gilbertchen/duplicacy/wiki/Quick-Start"
  - label: "Duplicacy wiki, check"
    url: "https://github.com/gilbertchen/duplicacy/wiki/check"
  - label: "Duplicacy wiki, copy"
    url: "https://github.com/gilbertchen/duplicacy/wiki/copy"
  - label: "Duplicacy wiki, password"
    url: "https://github.com/gilbertchen/duplicacy/wiki/password"
  - label: "Duplicacy wiki, pre and post command scripts"
    url: "https://github.com/gilbertchen/duplicacy/wiki/Pre-Command-and-Post-Command-Scripts"
  - label: "Duplicacy wiki, exit codes"
    url: "https://github.com/gilbertchen/duplicacy/wiki/Exit-Codes"
  - label: "Duplicacy wiki, snapshot format"
    url: "https://github.com/gilbertchen/duplicacy/wiki/Snapshot-Format"
  - label: "Duplicacy paper, IEEE Transactions on Cloud Computing (final draft)"
    url: "https://github.com/gilbertchen/duplicacy/blob/master/duplicacy_paper.pdf"
  - label: "Duplicacy Web Edition 1.2.0 release notes (email, JSON report)"
    url: "https://forum.duplicacy.com/t/duplicacy-web-edition-1-2-0-is-now-available/3175"
  - label: "Duplicacy Web Edition 1.8.3 release notes and NAS packages"
    url: "https://forum.duplicacy.com/t/duplicacy-web-edition-1-8-3-releases/8419"
  - label: "Plakar, managing passphrases"
    url: "https://www.plakar.io/docs/community/main/guides/managing-passphrases/"
  - label: "Plakar integrations list"
    url: "https://www.plakar.io/integrations/"
  - label: "Plakar Oracle Database integration"
    url: "https://www.plakar.io/docs/community/main/integrations/oracle/"
  - label: "Plakar repository on GitHub (licence, stars, releases)"
    url: "https://github.com/PlakarKorp/plakar"
  - label: "Plakar cryptography review by Jean-Philippe Aumasson (2025)"
    url: "https://www.plakar.io/posts/2025-02-28/audit-of-plakar-cryptography/"
  - label: "Plakar, how maintenance works (locks, grace period)"
    url: "https://www.plakar.io/docs/community/main/explanations/how-maintenance-works/"
---
