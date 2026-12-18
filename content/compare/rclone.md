---
title: "Plakar vs rclone"
slug: "rclone"
description:
  "Plakar vs rclone 1.76.0: rclone syncs files to 61 storage backends. Plakar
  adds snapshots, deduplication, retention and audited encryption on top. Dated
  facts."
summary:
  "rclone syncs files across 61 backends, while Plakar adds snapshots,
  deduplication, retention and encryption on by default."
track: "oss"
plakar_product: "Plakar"
plakar_version: "Plakar 1.1.8"
competitor: "rclone"
competitor_short: "rclone"
competitor_version: "1.76.0"
verified: "2026-12-07"
secondary_cta_label: "Install Plakar"
secondary_cta_url: "/download/"
verdict:
  "rclone is the best tool for moving files between 61 storage backends, and it
  stores plain files, which is a feature. It is not a snapshot backup tool: no
  snapshots, no deduplication, no retention. Plakar adds those, plus encryption
  on by default and application-aware sources, and its rclone connector can use
  supported remotes as storage. Pick rclone to mirror or migrate files. Pick
  Plakar when you need to restore what a file looked like on a given date."
highlights:
  - title: "Snapshots, deduplication and retention on top of sync"
    text:
      "rclone sync makes the target look like the source. Its backup story is a
      side folder for displaced files (--backup-dir) or bucket versioning,
      cleaned up by hand or by script. Plakar keeps every backup as an
      independent snapshot, deduplicates with content-defined chunking and
      applies retention rules with plakar policy."
  - title: "Encryption that hides more than crypt"
    text:
      "rclone's crypt wrapper encrypts content and names but leaves file sizes,
      modification times and directory structure visible, and its compress
      wrapper is experimental. Plakar encrypts and compresses every chunk by
      default, with cryptography audited independently in 2025."
  - title: "rclone under Plakar, not instead of it"
    text:
      "Plakar has a connector that embeds rclone. Its eight supported providers
      (Google Drive, Google Photos, OneDrive, Dropbox, OpenDrive, Proton Drive,
      Koofr and iCloud Drive) can be a backup source, the storage for a Kloset
      store, or a restore destination. You keep your remotes and add a real
      backup history."
table:
  - section: "Architecture and licensing"
    rows:
      - capability: "Central management"
        hint: "Can you see and drive more than one host?"
        plakar:
          {
            status: "partial",
            note:
              "Single binary with a built-in web UI (plakar ui) and a local API.
              No fleet view without Control Plane.",
          }
        competitor:
          {
            status: "partial",
            note:
              "Single binary, no user roles. Optional rc API and web GUI on one
              host. No fleet view.",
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
              "MIT, fully open, nothing closed. The target holds plain files any
              client can read.",
          }
      - capability: "Point-in-time snapshots"
        hint: "Can you go back to how things were on a date?"
        plakar:
          {
            status: "yes",
            note: "Every backup is an independent, content-addressed snapshot.",
          }
        competitor:
          {
            status: "no",
            note:
              "No snapshots. --backup-dir keeps displaced files, --copy-dest
              builds dated full copies, and S3 or B2 versioning shows a bucket
              at a past time, one object at a time.",
          }
  - section: "Storage engine and security"
    rows:
      - capability: "Deduplication"
        plakar:
          {
            status: "yes",
            note:
              "Content-defined chunking across everything in a store. Not across
              stores.",
          }
        competitor:
          {
            status: "no",
            note:
              "One source file is one object on the target. The FAQ says rclone
              cannot upload partial changes to an object.",
          }
      - capability: "Encryption with keys you hold"
        plakar:
          {
            status: "yes",
            note:
              "AES-256-GCM-SIV, Argon2id, on by default, independently audited
              in 2025. Storage never sees keys.",
          }
        competitor:
          {
            status: "partial",
            note:
              "Optional crypt wrapper. File sizes, modtimes and directory
              structure stay visible. The password is only lightly obscured in
              rclone.conf unless config encryption is on.",
          }
      - capability: "Compression"
        plakar: { status: "yes", note: "LZ4 on every chunk, built in." }
        competitor:
          {
            status: "partial",
            note:
              "Experimental compress wrapper: its own docs say things may break
              and data may be lost. rclone archive create writes zip or tar
              archives to a remote.",
          }
      - capability: "Immutability"
        plakar:
          {
            status: "partial",
            note: "Relies on object lock on the storage backend.",
          }
        competitor:
          {
            status: "partial",
            note:
              "The --immutable flag refuses to change existing files. Since 1.74
              rclone can set S3 Object Lock retention on upload
              (--s3-object-lock-mode, --s3-object-lock-retain-until-date).",
          }
      - capability: "Security posture"
        plakar:
          {
            status: "partial",
            note:
              "Encryption on by default with independently audited cryptography,
              signed packages, bearer-token auth and no deletes by default on
              plakar server. No RBAC or audit log in open source Plakar.",
          }
        competitor:
          {
            status: "partial",
            note:
              "The rc API and GUI are off by default, bind to localhost and
              require auth since 1.74. Docs equate rc access with shell access.
              Releases are GPG-signed.",
          }
  - section: "Workloads and integrations"
    rows:
      - capability: "Application-aware sources"
        plakar:
          {
            status: "yes",
            note:
              "VMware, Proxmox, OpenStack, Kubernetes with KubeVirt, PostgreSQL,
              MySQL, MongoDB, Windows VSS, SQL Server, IMAP.",
          }
        competitor:
          {
            status: "no",
            note:
              "Files and objects only, from any of its 61 backends (local disks,
              SMB, SFTP, cloud drives, buckets). No mailbox (IMAP) source. No
              VM, database or Kubernetes awareness.",
          }
      - capability: "Files that change during backup"
        plakar:
          {
            status: "partial",
            note:
              "Consistent captures where the platform offers them: Windows VSS,
              VMware VM snapshots, Kubernetes CSI snapshots, native database
              dumps. No LVM or ZFS snapshot for plain Linux files.",
          }
        competitor:
          {
            status: "no",
            note:
              "Detects a file modified during transfer and fails that file,
              unless you pass --local-no-check-updated. No VSS or snapshot
              integration.",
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
              "No operator or CRDs. Run it as a CronJob container. Third-party
              CSI drivers can mount remotes as volumes.",
          }
      - capability: "Storage targets"
        plakar:
          {
            status: "yes",
            note:
              "Stores on local disk, S3 and compatibles, Azure Blob, GCS, SFTP,
              an OCI registry and supported rclone remotes. FTP, NFS, SMB and
              WebDAV are source and restore connectors only.",
          }
        competitor:
          {
            status: "yes",
            note:
              "61 backend types, including S3 (more than 50 named providers),
              Azure, GCS, Swift, B2, SFTP, SMB, WebDAV and Storj. No direct tape
              support, only through an S3 tape gateway.",
          }
      - capability: "Plain files on the target"
        hint: "Can you open the target with any client?"
        plakar:
          {
            status: "no",
            note:
              "A Kloset store holds encrypted chunks. Read it with open source
              Plakar or the Go SDK, not a file browser.",
          }
        competitor:
          {
            status: "yes",
            note:
              "The target is a copy of your files, unless you use the crypt or
              chunker wrappers, which need rclone to read back.",
          }
      - capability: "Two-way sync, live mount and serve"
        plakar:
          {
            status: "no",
            note:
              "plakar mount exposes snapshots read-only. No two-way sync and no
              protocol gateway.",
          }
        competitor:
          {
            status: "yes",
            note:
              "bisync, mount, and serve over HTTP, WebDAV, SFTP, FTP, NFS, S3,
              DLNA and the restic REST protocol.",
          }
  - section: "Automation and restore"
    rows:
      - capability: "Retention policy"
        plakar:
          {
            status: "yes",
            note:
              "Keep rules managed with plakar policy. Snapshots outside the
              rules are pruned.",
          }
        competitor:
          {
            status: "no",
            note:
              "No retention engine. Prune --backup-dir folders yourself (for
              example a scripted rclone delete --min-age) or with backend
              lifecycle rules.",
          }
      - capability: "Verify a backup without restoring"
        plakar:
          {
            status: "yes",
            note:
              "plakar check verifies a snapshot in place. Mount, diff and cat
              work without a restore.",
          }
        competitor:
          {
            status: "partial",
            note:
              "check compares sizes and hashes, --download compares bytes. It
              proves the copy matches now, not a past state.",
          }
      - capability: "Restore a point in time"
        plakar:
          {
            status: "yes",
            note:
              "Restore any snapshot, any path, to any destination connector
              (cross-connector restore).",
          }
        competitor:
          {
            status: "partial",
            note:
              "Copy back the current tree. Older versions only from --backup-dir
              folders or bucket versioning (--s3-version-at, --b2-version-at).",
          }
      - capability: "Restore anywhere"
        hint: "Restore a snapshot into a different kind of destination"
        plakar:
          {
            status: "yes",
            note:
              "Any snapshot restores to any destination connector: filesystem,
              S3, SFTP, a Kubernetes namespace.",
          }
        competitor:
          {
            status: "partial",
            note:
              "Copies files between any two of its backends, often server-side.
              Only files, and only their current state unless the backend keeps
              versions. No application-aware destinations.",
          }
      - capability: "Built-in scheduler"
        plakar:
          {
            status: "no",
            note:
              "None in open source Plakar. Docs use cron, systemd, launchd or
              Task Scheduler.",
          }
        competitor:
          { status: "no", note: "None. cron, systemd or Task Scheduler." }
      - capability: "Browse backups in a UI"
        plakar:
          {
            status: "yes",
            note:
              "plakar ui serves a local web UI to browse snapshots, compare them
              and restore files. Backups start from the CLI.",
          }
        competitor:
          {
            status: "partial",
            note:
              "rclone gui (embedded since 1.74, out of beta in 1.76) has a file
              explorer and drives transfers, mounts and serves. There is no
              backup history to browse.",
          }
sections_intro:
  "rclone and Plakar solve different problems. These four points decide what you
  need on top of rclone sync, and when rclone alone is enough."
sections:
  - heading: "Sync is not backup"
    competitor_text:
      "rclone sync makes the destination identical to the source. Delete a file
      at home and the next sync deletes it on the target. The documented way
      around this is --backup-dir, which moves displaced files into a side
      folder (dated if you name it that way), or object versioning on the
      bucket. There is no snapshot, no catalog and no retention engine: you
      clean old side folders yourself or with lifecycle rules. Restore means
      copying a directory tree back."
    plakar_text:
      "Every plakar backup is an independent snapshot you can list, mount, diff
      and restore on its own. Retention rules are managed with plakar policy.
      plakar check verifies a snapshot without restoring it. You can restore one
      file from last month to a different destination than it came from."
    bullets:
      - "rclone: sync plus the --backup-dir, --suffix and --immutable flags are
        not a history"
      - "Plakar: backup, check, policy, restore and mount work on snapshots"
      - "Plakar restores a snapshot of X into Y, for example an SFTP source into
        S3"
  - heading: "What the storage provider can see"
    competitor_text:
      "rclone's crypt remote encrypts file content (XSalsa20-Poly1305) and file
      names (AES-256 EME) with a password you hold. Its docs list what it does
      not hide: file sizes, modification times, directory structure and whether
      two files share a name. Neither tool changes a password in place: rclone
      re-uploads the data, Plakar syncs it into a new store. The compress remote
      is marked experimental, with a warning that things may break and data may
      be lost."
    plakar_text:
      "Plakar encrypts and compresses every chunk by default. The store holds
      content-addressed chunks, so the provider sees neither names, sizes nor
      structure. Keys never leave you. The cryptography (AES-256-GCM-SIV,
      Argon2id, BLAKE3, Ed25519) was audited independently in February 2025."
    bullets:
      - "rclone crypt docs: sizes, modtimes and structure are visible on the
        target"
      - "Plakar: encryption on by default, audit published 2025-02-28"
      - "Deduplication means the same chunk is stored once across a whole store"
  - heading: "Use rclone under Plakar"
    competitor_text:
      "rclone's real strength in backup is reach. It speaks to 61 backend types
      from one binary, with published support tiers. The S3 backend alone lists
      more than 50 named providers. That is why restic and kopia use it as a
      transport. If a provider is not on Plakar's native list, rclone probably
      reaches it."
    plakar_text:
      "Plakar ships a connector that embeds rclone. A configured remote for one
      of its eight supported providers can be a backup source (back up a Google
      Drive or OneDrive account), the storage for a Kloset store, or a restore
      destination. Other remotes are not listed as supported. You keep your
      rclone.conf and add snapshots, deduplication, encryption and retention on
      top."
    bullets:
      - "Connector page: /integrations/rclone/"
      - "Source, storage and destination roles use the same remote"
      - "Native Plakar connectors exist for S3, Azure, GCS, SFTP, NFS, SMB and
        WebDAV without rclone (NFS, SMB and WebDAV as source and restore only)"
  - heading: "Where rclone is ahead today"
    competitor_text:
      "rclone reaches 61 backends. The target holds plain files that any client
      can read, which is the strongest exit path there is. rclone mount (a live
      remote as a drive), serve (http, webdav, sftp, s3, restic and more) and
      bisync have no equivalent in plakar. The project has more than 61,000
      GitHub stars, more than a thousand contributors, a full-time maintainer
      and monthly patch releases. Its docs label experimental features
      honestly."
    plakar_text:
      "Plakar's community is far smaller (about 2,500 stars), there is no
      third-party reader for the Kloset format, six connectors are closed
      binaries, and there is no built-in scheduler. Plakar does not do two-way
      sync or serve a remote over another protocol. If you need to mirror or
      migrate files, not keep a history, rclone is the right tool."
choose_competitor:
  - "You want to mirror or migrate files between clouds and keep plain files on
    the target that any client can read."
  - "You need a backend Plakar does not reach natively and do not need snapshots
    (or you will put Plakar on top)."
  - "You need mount, serve or two-way sync (bisync) rather than a backup
    history."
  - "You want the largest community and a full-time maintainer behind a single
    binary."
choose_plakar:
  - "You need to restore what a file, a database or a VM looked like on a given
    date, not only the latest copy."
  - "You want deduplication and retention rules instead of dated side folders
    cleaned up by hand or by script."
  - "You want encryption on by default where the storage provider sees no names,
    sizes or structure."
  - "You back up VMs, Kubernetes, databases or Windows with VSS, not only
    files."
  - "You want to verify a backup in place and browse it in a UI without
    restoring it."
faq:
  - q: "Is rclone a backup tool?"
    a:
      "rclone describes itself as rsync for cloud storage, and rclone.org lists
      backup among its uses. It copies, syncs, moves and mounts files. It has no
      snapshots, no deduplication and no retention policy. Its backup story is
      sync with --backup-dir, dated copies with --copy-dest, or bucket
      versioning. That keeps files, not point-in-time snapshots."
  - q: "Can Plakar use my rclone remotes?"
    a:
      "Yes, for the eight providers its rclone connector supports (Google Drive,
      Google Photos, OneDrive, Dropbox, OpenDrive, Proton Drive, Koofr and
      iCloud Drive). Such a remote can be a backup source, the storage backend
      for a Kloset store, or a restore destination."
  - q: "Does rclone deduplicate?"
    a:
      "No. One source file becomes one object on the target. The rclone FAQ
      explains that cloud stores do not support partial uploads, so a one-byte
      change re-uploads the whole file. Plakar splits files into content-defined
      chunks and stores each chunk once per store."
  - q: "Is rclone crypt enough to protect my data?"
    a:
      "It encrypts content and names with a password you hold, which is good.
      Its docs list what stays visible: file sizes, modification times,
      directory structure and name equality. The password is stored lightly
      obscured in rclone.conf unless you enable config encryption. Plakar hides
      names, sizes and structure by default."
  - q: "What does Plakar not do that rclone does?"
    a:
      "Two-way sync (bisync), mounting a remote as a drive, serving a remote
      over http, webdav, sftp or s3, and reaching 61 backends natively. Plakar
      has no built-in scheduler, a much smaller community and no third-party
      reader for its format. For the next step up when you need a control plane,
      Plakar Control Plane adds scheduling, roles and a fleet view on top of the
      same stores."
  - q: "How mature is Plakar compared with rclone?"
    a:
      "Plakar's repository dates from March 2021 and version 1.0 shipped in May
      2025, after an independent review of its cryptography in February 2025.
      Version 1.1 followed in June 2026. rclone has a longer public track record
      and more users, and if that is your first criterion it is the safer pick
      today. Plakar's answer is that every snapshot can be verified without
      restoring, and both the code and the cryptography review are public."
sources:
  - label: "Introducing Plakar v1.0 (May 2025)"
    url: "https://www.plakar.io/posts/2025-05-01/introducing-plakar-v1.0-to-redefine-open-source-data-protection-with-3m-funding/"
  - label: "rclone FAQ, no partial uploads or binary diffs"
    url: "https://rclone.org/faq/"
  - label: "rclone crypt remote, what it does not hide"
    url: "https://rclone.org/crypt/"
  - label: "rclone compress remote, experimental warning"
    url: "https://rclone.org/compress/"
  - label: "rclone global flags, --backup-dir, --suffix, --immutable"
    url: "https://rclone.org/docs/"
  - label: "rclone overview, supported backends"
    url: "https://rclone.org/overview/"
  - label: "rclone local backend, files updated during transfer"
    url: "https://rclone.org/local/"
  - label: "rclone check command"
    url: "https://rclone.org/commands/rclone_check/"
  - label: "rclone remote control API (rc)"
    url: "https://rclone.org/rc/"
  - label: "rclone S3 backend, providers, versioning and object lock"
    url: "https://rclone.org/s3/"
  - label: "rclone changelog, S3 Object Lock and rclone gui in v1.74.0"
    url: "https://rclone.org/changelog/"
  - label: "rclone GUI, beta"
    url: "https://rclone.org/gui/"
  - label: "rclone backend support tiers"
    url: "https://rclone.org/tiers/"
  - label: "rclone chunker remote"
    url: "https://rclone.org/chunker/"
  - label: "rclone delete command, --min-age filter"
    url: "https://rclone.org/commands/rclone_delete/"
  - label: "rclone serve command"
    url: "https://rclone.org/commands/rclone_serve/"
  - label: "rclone bisync"
    url: "https://rclone.org/bisync/"
  - label: "rclone Docker volume plugin"
    url: "https://rclone.org/docker/"
  - label: "csi-rclone, a third-party Kubernetes CSI driver"
    url: "https://github.com/wunderio/csi-rclone"
  - label: "rclone contributors"
    url: "https://rclone.org/authors/"
  - label: "rclone sponsor page, full-time maintainer"
    url: "https://rclone.org/sponsor/"
  - label: "rclone changelog, v1.76.0"
    url: "https://rclone.org/changelog/"
  - label: "rclone serve"
    url: "https://rclone.org/commands/rclone_serve/"
  - label: "rclone docs, --copy-dest"
    url: "https://rclone.org/docs/"
  - label: "Plakar rclone connector, supported providers"
    url: "https://github.com/PlakarKorp/integrations/tree/main/rclone"
  - label: "Plakar, managing passphrases"
    url: "https://www.plakar.io/docs/community/main/guides/managing-passphrases/"
  - label: "Kopia repositories, rclone support (experimental)"
    url: "https://kopia.io/docs/repositories/"
  - label: "restic, using rclone as a backend"
    url: "https://restic.readthedocs.io/en/stable/030_preparing_a_new_repo.html"
  - label: "Plakar rclone integration"
    url: "https://www.plakar.io/integrations/rclone/"
---
