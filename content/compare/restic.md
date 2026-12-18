---
title: "Plakar vs restic"
slug: "restic"
description:
  "Plakar vs restic: two open source Go binaries with client-side encryption and
  deduplication. Where they match, where they differ, with dated sources."
summary:
  "Both encrypt and deduplicate; restic fits plain file backups, while Plakar
  adds application-aware sources like VMs, Kubernetes and databases."
track: "oss"
plakar_product: "Plakar"
plakar_version: "Plakar 1.1.8"
competitor: "restic"
competitor_short: "restic"
competitor_version: "0.20.0"
verified: "2026-12-07"
secondary_cta_label: "Install Plakar"
secondary_cta_url: "/download/"
verdict:
  "restic is the most trusted tool in this category: a single binary, a
  documented format, an independent reimplementation and a large community.
  Plakar matches it on the basics (one Go binary, client-side encryption,
  content-defined deduplication, check without restore, FUSE mount) and adds
  what restic does not do: application-aware sources like VMs, Kubernetes,
  OpenStack and databases, restore of any snapshot into any destination, and a
  built-in web UI. Pick restic for plain file backups where its ecosystem
  matters more than connectors. Pick Plakar when your data lives in
  applications, not only in files."
highlights:
  - title: "Back up applications, not only files"
    text:
      "restic reads a filesystem or a stdin stream. Plakar has connectors for
      VMware, Proxmox, Kubernetes (including KubeVirt VMs), OpenStack,
      PostgreSQL, MySQL, MongoDB, SQL Server, Windows VSS and cloud drives."
  - title: "Restore into any destination"
    text:
      "A Plakar snapshot restores through a different connector than its source:
      a filesystem, an S3 bucket, an SFTP server or another Kubernetes
      namespace. restic restores files to a local path, or dumps them as tar or
      zip."
  - title: "A UI and a check command built in"
    text:
      "plakar ui browses, searches and restores from a store in your browser.
      plakar check verifies a snapshot without restoring it. restic has check
      --read-data too, but no UI of its own: that is Backrest, a separate
      project."
table:
  - section: "Architecture and licensing"
    rows:
      - capability: "Single binary, no server"
        hint: "Can you run it with nothing else installed?"
        plakar:
          {
            status: "yes",
            note:
              "One Go binary for Linux, macOS, FreeBSD and Windows (no
              bare-metal image). Data goes from the client to the storage
              backend. No agent. S3, SFTP and other connectors install as
              separate packages.",
          }
        competitor:
          {
            status: "yes",
            note:
              "One Go binary, no server needed. Optional rest-server as a
              self-hosted HTTP target.",
          }
      - capability: "Open source engine and format"
        hint: "Can you read your backups without the vendor?"
        plakar:
          {
            status: "yes",
            note:
              "Plakar and its Kloset engine are ISC. Six connectors (VSS, SQL
              Server, AD, VMware, Scaleway, Oracle) are closed source, free in
              Plakar Community.",
          }
        competitor:
          {
            status: "yes",
            note:
              "BSD-2-Clause, fully open. Documented repository format with an
              independent reimplementation, rustic.",
          }
      - capability: "Central management"
        hint: "Seeing several machines or stores in one place"
        plakar:
          {
            status: "partial",
            note:
              "plakar ui and plakar server work per store. A view across
              machines needs Plakar Control Plane, a separate commercial product
              with a free plan.",
          }
        competitor:
          {
            status: "no",
            note:
              "No server, no central view. rest-server is a storage target only.
              Backrest is a third-party web UI.",
          }
  - section: "Storage engine and security"
    rows:
      - capability: "Deduplication"
        plakar:
          {
            status: "yes",
            note:
              "Content-defined chunking (FastCDC) across everything in a store.
              Not across stores.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Content-defined chunking (Rabin fingerprint) across everything in
              a repository. Not across repositories.",
          }
      - capability: "Compression"
        plakar: { status: "yes", note: "LZ4, on by default." }
        competitor:
          {
            status: "yes",
            note:
              "zstd on format v2, with off, fastest, auto, better and max
              modes.",
          }
      - capability: "Encryption with keys you hold"
        plakar:
          {
            status: "yes",
            note:
              "AES-256-GCM-SIV, Argon2id key derivation, on by default.
              Independent cryptographic audit in 2025. Storage never sees
              keys.",
          }
        competitor:
          {
            status: "yes",
            note:
              "AES-256-CTR with Poly1305-AES, keys derived from your password
              with scrypt. Several keys per repository. Filippo Valsorda
              reviewed the design in 2017, in his words not an audit.",
          }
      - capability: "Key management"
        hint: "Changing a passphrase, several keys per repository"
        plakar:
          {
            status: "partial",
            note:
              "One passphrase per store. Changing it means creating a new store
              and syncing the snapshots into it.",
          }
        competitor:
          {
            status: "yes",
            note:
              "restic key add, remove and passwd. Several keys can open the same
              repository.",
          }
      - capability: "Immutability"
        plakar:
          {
            status: "partial",
            note:
              "Relies on object lock on the storage backend. Snapshots are
              content-addressed and tamper-evident.",
          }
        competitor:
          {
            status: "partial",
            note:
              "Append-only through rest-server or rclone serve restic. Docs warn
              that fake snapshots can defeat count-based --keep-* rules, and
              recommend --keep-within.",
          }
      - capability: "Access control and audit log"
        plakar:
          {
            status: "partial",
            note:
              "Passphrase or keyfile per store. plakar server can require a
              bearer token and refuses deletes by default. No roles, MFA or
              audit log in open source Plakar.",
          }
        competitor:
          {
            status: "partial",
            note:
              "One repository password with optional extra keys. rest-server can
              run append-only. No roles, MFA or audit log.",
          }
      - capability: "Portable single-file archive"
        hint: "One encrypted file you can carry offline"
        plakar:
          {
            status: "yes",
            note:
              "plakar ptar packs stores or paths into one compressed, encrypted
              .ptar file that lists, checks and restores like a store.",
          }
        competitor:
          {
            status: "no",
            note:
              "A repository is a directory of files. restic dump writes restored
              files as a tar or zip archive.",
          }
      - capability: "Copy between repositories"
        plakar:
          {
            status: "yes",
            note:
              "plakar sync copies snapshots to, from or both ways with another
              store, selected by ID or query. Each store keeps its own key.",
          }
        competitor:
          {
            status: "yes",
            note:
              "restic copy copies snapshots from one repository into another
              that already exists. Initialize it with the same chunker
              parameters to keep deduplication.",
          }
  - section: "Workloads and integrations"
    rows:
      - capability: "Filesystems"
        plakar:
          {
            status: "yes",
            note:
              "Local filesystem on all platforms. Windows VSS through a
              connector, closed source, free in Plakar Community.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Linux, BSD, macOS and Windows, with VSS snapshots through
              --use-fs-snapshot.",
          }
      - capability: "Hypervisors"
        plakar:
          {
            status: "partial",
            note:
              "VMware vSphere (agentless, closed source, free in Plakar
              Community), Proxmox VE, OpenStack, KubeVirt and OpenShift
              Virtualization. No Hyper-V or Nutanix.",
          }
        competitor:
          {
            status: "no",
            note:
              "No VM backup. restic sees only the files a VM host or guest
              exposes.",
          }
      - capability: "Kubernetes"
        plakar:
          {
            status: "yes",
            note:
              "Native connector for Kubernetes and OpenShift: resources, CSI
              snapshots, PVCs, KubeVirt VMs, namespace remapping on restore.",
          }
        competitor:
          {
            status: "no",
            note:
              "Nothing native. The third-party operators K8up and VolSync use
              restic. Velero used it as a data mover and has replaced it with
              Kopia.",
          }
      - capability: "Databases"
        plakar:
          {
            status: "partial",
            note:
              "PostgreSQL, MySQL/MariaDB, MongoDB and etcd (open). SQL Server
              and Oracle (single instance, no RAC) free in Plakar Community. The
              vendor client tools must be on the host.",
          }
        competitor:
          {
            status: "partial",
            note:
              "No connectors. You pipe a dump into restic with --stdin or
              --stdin-from-command.",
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
              "Not supported as sources. Only what you first sync to a local
              disk.",
          }
      - capability: "Object storage as a source"
        hint: "Back up the contents of a bucket, not just store backups in one"
        plakar:
          {
            status: "yes",
            note:
              "The S3 connector backs up an S3-compatible bucket and restores
              into a bucket.",
          }
        competitor:
          {
            status: "no",
            note:
              "S3 holds the repository only. Copy or mount the bucket locally
              first, for example with rclone.",
          }
      - capability: "Storage targets"
        plakar:
          {
            status: "yes",
            note:
              "Local disk, HTTP and ptar built in. S3 and compatibles, Azure
              Blob, GCS, SFTP, OCI registry and rclone are packages: a free
              login to install, or build from source.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Local, SFTP, rest-server, S3 and S3-compatible, OpenStack Swift,
              Backblaze B2, Azure Blob, Google Cloud Storage, rclone. All built
              into the binary, no login.",
          }
  - section: "Automation and restore"
    rows:
      - capability: "Built-in scheduler"
        plakar:
          {
            status: "no",
            note:
              "None in open source Plakar. Docs use cron, systemd, launchd or
              Task Scheduler. Retention runs through plakar policy.",
          }
        competitor:
          {
            status: "no",
            note:
              "Docs say restic does not have a built-in way of scheduling
              backups. They point to cron, systemd, Task Scheduler or
              resticprofile.",
          }
      - capability: "Scripting and JSON output"
        plakar:
          {
            status: "yes",
            note:
              "JSON output, a query language for snapshots, a local HTTP API
              behind plakar ui, a Go SDK for custom connectors.",
          }
        competitor:
          {
            status: "yes",
            note:
              "--json on backup, check, diff, find, forget, ls, prune, restore,
              snapshots and stats. Documented exit codes.",
          }
      - capability: "Restore anywhere"
        hint: "Restore a snapshot into a different kind of destination"
        plakar:
          {
            status: "yes",
            note:
              "A snapshot restores through a different destination connector
              than its source: a filesystem, S3, SFTP, another Kubernetes
              namespace.",
          }
        competitor:
          {
            status: "partial",
            note:
              "Restore to a local path with include and exclude filters, or dump
              to tar and zip. No other destination types.",
          }
      - capability: "Restore into a database"
        plakar:
          {
            status: "yes",
            note:
              "restore -to a PostgreSQL, MySQL/MariaDB or MongoDB connector runs
              pg_restore and psql, mysql or mongorestore against the target.",
          }
        competitor:
          {
            status: "partial",
            note:
              "Stream the dump file out with restic dump and pipe it into the
              database client yourself.",
          }
      - capability: "Verify without restoring"
        plakar:
          {
            status: "yes",
            note:
              "plakar check verifies snapshot integrity. Options for a fast
              structural pass or a full read.",
          }
        competitor:
          {
            status: "yes",
            note:
              "restic check for structure, check --read-data or
              --read-data-subset for full or sampled content. Repair tools
              too.",
          }
      - capability: "Browse a backup without restoring"
        plakar:
          {
            status: "yes",
            note:
              "Mount any snapshot as a read-only filesystem, diff two snapshots,
              cat a single file, browse in the UI.",
          }
        competitor:
          {
            status: "yes",
            note: "FUSE mount on Linux, macOS and FreeBSD, ls, find and dump.",
          }
      - capability: "Compare snapshots"
        plakar:
          {
            status: "yes",
            note:
              "plakar diff shows file changes as a unified diff, recursively
              over directories, with optional highlighting.",
          }
        competitor:
          {
            status: "yes",
            note:
              "restic diff lists added, removed and changed paths with byte
              totals, plus metadata changes with --metadata. No line-level diff
              of file contents.",
          }
      - capability: "Built-in UI"
        plakar:
          {
            status: "yes",
            note:
              "plakar ui serves a web interface to browse, search and restore
              from a store. Backups start from the CLI.",
          }
        competitor:
          {
            status: "no",
            note:
              "Command line only. Backrest is a separate project that adds a web
              UI and scheduling.",
          }
sections_intro:
  "Both tools get the storage layer right. These four points decide most restic
  versus Plakar evaluations."
sections:
  - heading: "What you can back up"
    competitor_text:
      "restic backs up a filesystem path or a stream on stdin. That is the whole
      input model. Windows users can take a VSS snapshot first with
      --use-fs-snapshot. For a database you run the dump tool yourself and pipe
      it in with --stdin-from-command. There is no connector for VMs,
      Kubernetes, OpenStack or any application."
    plakar_text:
      "Plakar uses the same model for files, and adds connectors that talk to
      the application. The Kubernetes connector reads resources, CSI snapshots,
      PVCs and KubeVirt VMs. The VMware connector takes a temporary snapshot and
      reads the disks over the vSphere API. The database connectors cover
      PostgreSQL, MySQL, MongoDB, SQL Server and etcd. Cloud drives like Google
      Drive, OneDrive and Dropbox are sources too."
    bullets:
      - "Connector list with licence per connector: /integrations/"
      - "Open connectors build with plakar pkg build; the SDK lets you write
        your own"
      - "Six connectors are closed source and free in Plakar Community: Windows
        VSS, SQL Server, Active Directory, VMware, Scaleway, Oracle"
  - heading: "Restore into something else"
    competitor_text:
      "restic restore writes files to a local path. restic dump writes a file or
      a tree as tar or zip. restic mount shows a snapshot as a filesystem. All
      three give you files on the machine running restic. Moving them anywhere
      else is a second step with another tool."
    plakar_text:
      "In Plakar every connector can be a source and a destination. A snapshot
      of a filesystem can restore into an S3 bucket or an SFTP server. A
      Kubernetes namespace can restore into another cluster under a new name.
      One command, no staging disk."
    bullets:
      - "plakar restore -to <destination> works with any configured destination
        connector"
      - "plakar sync copies a store between backends, so an S3 store can move to
        SFTP or local disk"
      - "plakar ptar exports a snapshot as a single portable archive"
  - heading: "Seeing and checking your backups"
    competitor_text:
      "restic check verifies the repository structure, and check --read-data
      reads every blob back to confirm it. --read-data-subset samples a part of
      the data for a cheaper run. There are repair commands for the index, packs
      and snapshots. There is no UI. Backrest, a separate open source project,
      adds a web interface and a scheduler on top of restic."
    plakar_text:
      "plakar check does the same job: it verifies a snapshot against its
      content hashes without restoring. plakar ui starts a web interface where
      you browse snapshots, search for a file, compare two snapshots and
      restore. The UI reads the same store Plakar writes, so nothing extra is
      installed."
    bullets:
      - "plakar ui, plakar check, plakar mount and plakar diff are part of the
        main binary"
      - "Neither tool chains incrementals: every snapshot is a full view of the
        data. Snapshots share deduplicated chunks, which is why both ship a
        check command"
      - "No built-in scheduler on either side: both rely on cron, systemd or
        Task Scheduler"
  - heading: "Where restic is ahead today"
    competitor_text:
      "restic has about 37,800 GitHub stars and about 400 contributors. Its
      repository format is documented, and rustic, a separate project written in
      Rust, reads and writes the same repositories. That is a real exit path:
      two independent implementations of one format. Backrest gives restic users
      a web UI with scheduling. The docs are honest about limits, down to the
      fake-snapshot attack on count-based retention in append-only mode. For
      plain file backups, restic is the safe default."
    plakar_text:
      "Plakar has about 2,500 stars and 46 contributors. Only the Plakar
      toolchain reads a Kloset store today. Six connectors are closed source,
      free in Plakar Community, and pre-built packages, S3 and SFTP included,
      need a free login (or a build from source). Plakar has no scheduler and no
      UI-based scheduling either. If you only back up files and you value a long
      community track record, restic is the lower-risk choice."
choose_competitor:
  - "You back up files and directories, and nothing else needs application-aware
    handling."
  - "You want a format with two independent implementations (restic and rustic)
    and a large community behind it."
  - "You already use Backrest, resticprofile or autorestic and your scheduling
    is solved."
  - "You want the tool with the largest community in this category."
  - "You want every storage backend built into one binary, with no login or
    package step."
choose_plakar:
  - "Your data lives in VMs, Kubernetes, OpenStack or databases and you want
    connectors, not dump scripts."
  - "You want to restore a snapshot into a different destination: another
    cluster, a bucket."
  - "You want a web UI to browse and restore without installing a second
    project."
  - "You want AES-256-GCM-SIV and Argon2id, with the cryptography reviewed
    independently in 2025."
  - "You want to restore a database straight into a running server, or carry a
    backup offline as one encrypted file."
faq:
  - q: "Is Plakar a replacement for restic?"
    a:
      "For file backups the two overlap: one Go binary, client-side encryption,
      deduplication, mount and check. Plakar adds application connectors,
      cross-connector restore and a UI. restic adds a larger community and an
      independent reimplementation. If you only need files, either works."
  - q: "Can Plakar read a restic repository?"
    a:
      "No. The formats are different. To move, restore from restic to a
      filesystem and back that up with plakar. That needs local space for the
      restored files, and it carries over one snapshot at a time, so most people
      keep the restic repository until its retention runs out."
  - q: "Does Plakar have a built-in scheduler?"
    a:
      "No, and restic does not either. Both document cron, systemd and Task
      Scheduler. plakar policy handles retention."
  - q: "Is Plakar fully open source?"
    a:
      "Plakar, the Kloset engine and the SDK are ISC licensed. Most connectors
      are open. Six connectors are closed source, free in Plakar Community:
      Windows VSS, SQL Server, Active Directory, VMware, Scaleway and Oracle. In
      1.1.8 the web UI ships as a compiled build, and its source is on the main
      branch of the repository. restic is BSD-2-Clause with no closed parts."
  - q: "How does encryption compare?"
    a:
      "Both encrypt on the client with keys derived from your password, and the
      storage never sees plaintext. restic uses AES-256-CTR with Poly1305-AES
      and scrypt. Plakar uses AES-256-GCM-SIV with Argon2id, on by default, and
      published an independent cryptographic audit in 2025."
  - q: "Can I restore Plakar backups without a Plakar account?"
    a:
      "Yes. Open source Plakar lists, verifies and restores every snapshot, and
      local, HTTP and ptar stores need nothing else. Pre-built packages (S3,
      SFTP, database and other connectors) need a free login to install; open
      source ones can be built from source with plakar pkg build instead. The
      six closed connectors need the login."
  - q: "How mature is Plakar compared with restic?"
    a:
      "Plakar's repository dates from March 2021 and version 1.0 shipped in May
      2025, after an independent review of its cryptography in February 2025.
      Version 1.1 followed in June 2026. restic has a longer public track record
      and more users, and if that is your first criterion it is the safer pick
      today. Plakar's answer is verifiability: plakar check verifies every
      snapshot without restoring, and the code is open to read."
sources:
  - label: "restic rest-server (append-only mode)"
    url: "https://github.com/restic/rest-server"
  - label: "Introducing Plakar v1.0 (May 2025)"
    url: "https://www.plakar.io/posts/2025-05-01/introducing-plakar-v1.0-to-redefine-open-source-data-protection-with-3m-funding/"
  - label: "restic repository on GitHub (licence, stars, releases)"
    url: "https://github.com/restic/restic"
  - label: "restic docs, preparing a new repository (backends)"
    url: "https://restic.readthedocs.io/en/stable/030_preparing_a_new_repo.html"
  - label: "restic docs, backing up (stdin, VSS, scheduling)"
    url: "https://restic.readthedocs.io/en/stable/040_backup.html"
  - label: "restic docs, restoring from backup (restore, dump, mount)"
    url: "https://restic.readthedocs.io/en/stable/050_restore.html"
  - label: "restic docs, working with repositories (check --read-data)"
    url: "https://restic.readthedocs.io/en/stable/045_working_with_repos.html"
  - label: "restic docs, removing backup snapshots (fake-snapshot warning)"
    url: "https://restic.readthedocs.io/en/stable/060_forget.html"
  - label: "restic docs, scripting (JSON output, exit codes)"
    url: "https://restic.readthedocs.io/en/stable/075_scripting.html"
  - label: "restic docs, references (repository format, encryption)"
    url: "https://restic.readthedocs.io/en/stable/100_references.html"
  - label: "restic 0.20.0 release notes"
    url: "https://github.com/restic/restic/releases/tag/v0.20.0"
  - label: "restic docs, working with repositories (copy)"
    url: "https://restic.readthedocs.io/en/stable/045_working_with_repos.html#copying-snapshots-between-repositories"
  - label: "restic cryptography, Filippo Valsorda (2017)"
    url: "https://words.filippo.io/restic-cryptography/"
  - label: "restic, managing repository keys"
    url: "https://restic.readthedocs.io/en/stable/070_encryption.html"
  - label: "Plakar, managing passphrases"
    url: "https://www.plakar.io/docs/community/main/guides/managing-passphrases/"
  - label: "K8up, Kubernetes backup operator based on restic"
    url: "https://github.com/k8up-io/k8up"
  - label: "rustic, independent Rust implementation of the restic format"
    url: "https://github.com/rustic-rs/rustic"
  - label: "Backrest, third-party web UI and scheduler for restic"
    url: "https://github.com/garethgeorge/backrest"
  - label: "plakar ptar, diff and sync reference"
    url: "https://www.plakar.io/docs/community/main/references/commands/plakar-ptar/"
  - label: "Plakar S3 integration (bucket as source)"
    url: "https://www.plakar.io/docs/community/main/integrations/s3/"
  - label: "Plakar PostgreSQL integration (restore with pg_restore)"
    url: "https://www.plakar.io/docs/community/main/integrations/postgres/"
  - label: "Plakar integrations list"
    url: "https://www.plakar.io/integrations/"
  - label: "Plakar repository on GitHub (licence, stars, releases)"
    url: "https://github.com/PlakarKorp/plakar"
  - label: "Plakar cryptography review by Jean-Philippe Aumasson (2025)"
    url: "https://www.plakar.io/posts/2025-02-28/audit-of-plakar-cryptography/"
  - label: "Plakar Oracle Database integration"
    url: "https://www.plakar.io/docs/community/main/integrations/oracle/"
---
