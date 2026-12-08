---
title: "Plakar vs Velero"
slug: "velero"
description:
  "Plakar vs Velero: open source Plakar compared with Velero 1.19 for Kubernetes
  backup. Encryption, etcd, restore targets and what runs in the cluster. Dated
  sources."
summary:
  "Velero is a Kubernetes-native backup tool that lives in the cluster; Plakar
  backs up Kubernetes from outside it, alongside VMs and databases."
track: "oss"
plakar_product: "Plakar"
plakar_version: "Plakar 1.1.8"
competitor: "Velero"
competitor_short: "Velero"
competitor_version: "1.19.0"
verified: "2026-12-07"
secondary_cta_label: "Install Plakar"
secondary_cta_url: "/download/"
verdict:
  "Velero is the reference open source tool for Kubernetes backup and migration.
  It runs inside the cluster as CRDs and controllers, has a scheduler with
  retention, pod hooks, and a large ecosystem of plugins, and Red Hat OADP is
  built on it. Plakar backs up Kubernetes from outside the cluster: resources,
  persistent volumes, KubeVirt VMs and etcd, encrypted with keys only you hold,
  into a store that also holds your VMs, databases and files. Pick Velero if
  Kubernetes is all you protect and you want everything managed as cluster
  resources. Pick Plakar if you want encryption you control and one backup tool
  for the cluster and everything around it."
highlights:
  - title: "Encryption with keys only you hold"
    text:
      "Velero does not encrypt resource backups itself and relies on the object
      store. Its Kopia data uses one static, common key for every repository it
      creates. Plakar encrypts every snapshot on the client, on by default, with
      a design audited by an independent cryptographer in 2025."
  - title: "Restore outside the cluster"
    text:
      "Velero restores into Kubernetes clusters. A Plakar snapshot restores into
      any destination connector: a namespace into another cluster, or a
      persistent volume's files into S3, SFTP or a local directory."
  - title: "Kubernetes and everything around it"
    text:
      "Velero protects Kubernetes. Plakar's Kubernetes connector sits next to
      connectors for etcd, VMware, Proxmox, OpenStack, PostgreSQL, MySQL,
      MongoDB and cloud drives, all writing to the same deduplicated store."
table:
  - section: "Architecture and licensing"
    rows:
      - capability: "What runs in the cluster"
        hint: "What do you install and grant before the first backup?"
        plakar:
          {
            status: "yes",
            note:
              "Nothing permanent. Plakar runs outside the cluster with a kube
              config. Volume backups start a temporary helper pod, reached over
              mTLS: no host paths, no privilege escalation, capabilities dropped
              to file access, but not forced to run as non-root.",
          }
        competitor:
          {
            status: "partial",
            note:
              "A Velero server Deployment, CRDs and a node agent DaemonSet for
              file system backup and data movement. The agent runs as root,
              mounts kubelet host paths for file system backup, and is
              privileged in some environments. Default RBAC is cluster-admin.",
          }
      - capability: "Open source engine and format"
        hint: "Can you read your backups without the project?"
        plakar:
          {
            status: "yes",
            note:
              "Plakar, its Kloset engine and the Kubernetes and etcd connectors
              are ISC. Pre-built connector packages need a free Plakar login;
              building from source does not.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Apache-2.0, a CNCF sandbox project. Resource backups are gzipped
              tarballs of JSON objects, readable with standard tools. Volume
              data sits in Kopia repositories.",
          }
      - capability: "Built-in UI and scheduler"
        plakar:
          {
            status: "partial",
            note:
              "Web UI with plakar ui to browse, diff and restore cluster
              snapshots. No scheduler in open source Plakar: run backups from
              cron or a CronJob.",
          }
        competitor:
          {
            status: "partial",
            note:
              "Schedule resources with cron syntax and a TTL, 30 days by
              default. No official UI; Velero ships a server and a CLI.",
          }
  - section: "Kubernetes coverage"
    rows:
      - capability: "Resources and manifests"
        plakar:
          {
            status: "yes",
            note:
              "Whole cluster, one namespace or a label selector, with resource
              status. Browse and diff snapshots, restore a single resource
              kind.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Whole cluster or filtered by namespace, resource type and label.
              Backups are not strictly atomic, as the docs note.",
          }
      - capability: "Persistent volumes"
        plakar:
          {
            status: "partial",
            note:
              "One PVC per run: a CSI VolumeSnapshot ingested through a helper
              pod, or a live read where CSI snapshots are missing (no
              point-in-time consistency). No namespace-wide volume backup yet.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Provider disk snapshots, CSI snapshots, CSI snapshot data
              movement to object storage (file system mover, or block mover with
              changed block tracking since 1.19), or file system backup of live
              volumes (beta quality per the docs).",
          }
      - capability: "etcd"
        plakar:
          {
            status: "yes",
            note:
              "Separate etcd connector (beta) takes a snapshot from any
              reachable etcd node, for self-managed clusters. Restore goes
              through etcdutl.",
          }
        competitor:
          {
            status: "no",
            note:
              "Works through the Kubernetes API. No etcd snapshot. On managed
              clusters etcd is not reachable anyway.",
          }
      - capability: "KubeVirt virtual machines"
        plakar:
          {
            status: "yes",
            note:
              "Built into the Kubernetes connector: KubeVirt takes the snapshot,
              Plakar ingests the disks. Restore into a cluster.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Through kubevirt-velero-plugin, maintained by the KubeVirt
              project and shipped as a default plugin in Red Hat OADP.",
          }
      - capability: "Application consistency"
        plakar:
          {
            status: "partial",
            note:
              "No pod exec hooks in the Kubernetes connector. Databases in the
              cluster can be backed up over the network with the PostgreSQL,
              MySQL or MongoDB connectors.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Pre and post exec hooks per pod, set with annotations, for
              example to lock a database while a volume is captured.",
          }
  - section: "Storage engine and security"
    rows:
      - capability: "Deduplication"
        plakar:
          {
            status: "yes",
            note:
              "Content-defined chunking across every snapshot in a store,
              resources and volume data alike, from any cluster or host.",
          }
        competitor:
          {
            status: "partial",
            note:
              "Kopia deduplicates volume data inside its repositories. Each
              backup uploads a new tarball of resources.",
          }
      - capability: "Encryption with keys you hold"
        plakar:
          {
            status: "yes",
            note:
              "AES-256-GCM-SIV, Argon2id, BLAKE3, on by default, client side.
              Independently audited in 2025. Storage never sees keys.",
          }
        competitor:
          {
            status: "partial",
            note:
              "Resource tarballs and snapshots are not encrypted by Velero; it
              relies on the storage provider. Kopia data uses a static, common
              key for all repositories, from a default password in a Secret you
              can change before the first backup.",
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
            status: "partial",
            note:
              "No explicit support. Per the docs, backups still work with S3
              Object Lock on versioned buckets and Azure version-level
              immutability, not with GCS bucket lock.",
          }
      - capability: "Access control"
        plakar:
          {
            status: "no",
            note:
              "No user accounts, RBAC or audit log in open source Plakar. Those
              live in Plakar Control Plane.",
          }
        competitor:
          {
            status: "partial",
            note:
              "No users of its own. Access goes through Kubernetes RBAC on
              Velero's custom resources. OADP adds namespace-scoped self-service
              for non-admins.",
          }
  - section: "Beyond the cluster"
    rows:
      - capability: "Other workloads"
        plakar:
          {
            status: "yes",
            note:
              "Proxmox VE, OpenStack, PostgreSQL, MySQL, MongoDB, filesystems,
              Google Drive, OneDrive, IMAP and more, plus closed source VMware
              vSphere and SQL Server connectors, in the same store.",
          }
        competitor:
          {
            status: "no",
            note:
              "Kubernetes only. The vSphere plugin covers volumes of clusters
              running on vSphere, not VMs.",
          }
      - capability: "Storage targets"
        plakar:
          {
            status: "yes",
            note:
              "S3 and compatibles, Azure Blob, Google Cloud Storage, SFTP, OCI
              registry, supported rclone remotes, local disk.",
          }
        competitor:
          {
            status: "partial",
            note:
              "Object storage only: AWS, Azure, GCP plugins plus S3-compatible
              stores not regularly tested by the Velero team. No filesystem or
              NFS target.",
          }
  - section: "Automation and restore"
    rows:
      - capability: "Policies and scheduling"
        plakar:
          {
            status: "partial",
            note:
              "Retention with plakar policy. No built-in scheduler. Scheduling
              with SLA policies is part of Plakar Control Plane.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Schedule resources with cron and time zones, per-backup TTL, and
              a garbage collector that removes expired backups.",
          }
      - capability: "Restore into another cluster"
        plakar:
          {
            status: "yes",
            note:
              "Point the destination connector at any cluster. Restore a
              namespace under a new name; the namespace is created if missing.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Migration through a shared backup location, namespace mappings
              and resource modifiers. No native volume snapshot migration across
              cloud providers, no restore to an older Kubernetes version.",
          }
      - capability: "Restore outside Kubernetes"
        plakar:
          {
            status: "yes",
            note:
              "Any snapshot restores to any destination connector, for example a
              PVC's files to S3, SFTP or a local directory.",
          }
        competitor:
          {
            status: "no",
            note:
              "Restores target a Kubernetes cluster. Resource tarballs can be
              downloaded and read by hand.",
          }
      - capability: "Verify and browse without restoring"
        plakar:
          {
            status: "yes",
            note:
              "plakar check verifies a snapshot without restoring. Browse
              manifests in the UI, diff two snapshots, cat a single resource.",
          }
        competitor:
          {
            status: "partial",
            note:
              "velero backup describe and logs show what was captured. No
              command checks backup integrity; repository maintenance jobs
              report success or failure.",
          }
sections_intro:
  "Both tools back up the same cluster. These four points decide most Velero
  versus Plakar evaluations."
sections:
  - heading: "Inside the cluster, or outside it"
    competitor_text:
      "Velero is built as a Kubernetes application. Backups, restores and
      schedules are custom resources, reconciled by a server Deployment in the
      cluster. File system backup adds a node agent DaemonSet that mounts
      kubelet host paths and runs as root, privileged in some environments. The
      default RBAC is cluster-admin. This is why Velero fits GitOps so well:
      everything is a resource. It also means the backup tool lives in the
      system it is protecting, with broad rights over it."
    plakar_text:
      "Plakar runs outside the cluster and talks to it through a kube config,
      like kubectl. Nothing stays installed: volume backups start a temporary
      helper pod, reached over mTLS, and remove it when they are done. The store
      credentials and the encryption key stay outside the cluster, so a
      compromised cluster does not hand over its own backups. Plakar can also
      run in a pod when you prefer that. Kubernetes-native CRDs come with the
      Plakar Operator, part of Plakar Control Plane, which is closed source."
    bullets:
      - "Velero: CRDs, a server Deployment and a node agent running as root"
      - "Plakar: a client outside the cluster, temporary helper pods over mTLS"
      - "Plakar Operator (Control Plane) for teams that want CRDs"
  - heading: "Who can read your backups"
    competitor_text:
      "Velero's docs say it does not encrypt its backups itself and relies on
      the object store and snapshot systems. Resource tarballs, which include
      Secrets, are protected by whatever encryption your bucket applies. Volume
      data written through Kopia is encrypted, but Velero uses one static,
      common key for every repository it creates, from a default password stored
      in a Secret. You can set your own password, but only before the first
      backup."
    plakar_text:
      "Plakar encrypts every snapshot on the client before it leaves the host,
      resources and volume data alike. Encryption is on by default, the key is
      derived from a passphrase you hold, and the storage provider sees only
      encrypted chunks. The design (AES-256-GCM-SIV, Argon2id, BLAKE3) was
      reviewed by an independent cryptographer in February 2025 and the report
      is public."
    bullets:
      - "Velero: storage-side encryption for resources, a shared static key for
        Kopia data"
      - "Plakar: client-side encryption on by default, audited in 2025"
      - "Both: Kubernetes Secrets end up in the backup, so encryption matters"
  - heading: "One cluster, or the whole estate"
    competitor_text:
      "Velero does one job: Kubernetes. It covers resources, volumes through
      several paths (block-level incrementals since 1.19), KubeVirt through a
      plugin from the KubeVirt project, and migration between clusters. Your
      VMs, databases outside the cluster, file servers and SaaS data need
      another tool, another store and another restore procedure. Velero has no
      etcd snapshot, which does not matter on a managed cluster where etcd is
      out of reach."
    plakar_text:
      "Plakar's Kubernetes connector is one connector among many. The same store
      holds cluster snapshots, etcd snapshots for self-managed clusters,
      vSphere, Proxmox and OpenStack VMs, PostgreSQL, MySQL and MongoDB dumps,
      file servers and cloud drives, all deduplicated together. Any snapshot
      restores into any destination: a namespace into another cluster, or a
      volume's files into S3. One tool to learn, one encryption model, one place
      to verify."
    bullets:
      - "Velero: Kubernetes only, object storage only"
      - "Plakar: Kubernetes, etcd, VMs, databases and files in one store"
      - "Plakar: restore a volume's files outside Kubernetes"
  - heading: "Where Velero is ahead today"
    competitor_text:
      "Velero is the default answer for Kubernetes backup and has years of
      production use. It has a scheduler with retention, pod exec hooks for
      application consistency, resource modifiers on restore, cloud provider
      snapshot plugins for AWS, Azure, GCP and vSphere, and Windows workloads
      support. Red Hat OADP is built on it. Its maintainers come from Broadcom,
      Red Hat and Microsoft, it is a CNCF sandbox project, and it has about
      10,400 GitHub stars. Everything is managed as Kubernetes resources, which
      suits GitOps."
    plakar_text:
      "Open source Plakar has no scheduler and no CRDs; both come with Plakar
      Control Plane. Its Kubernetes connector has no pod hooks, and the live PVC
      mode has no point-in-time consistency, so CSI snapshots are the way to
      back up a database volume. Volumes are backed up one PVC per run, where
      Velero captures a namespace and all its volumes in one backup. The
      community is smaller (about 2,500 GitHub stars), and pre-built connector
      packages need a free Plakar login. If you only protect Kubernetes and want
      everything declared as cluster resources, Velero is the simpler choice
      today."
choose_competitor:
  - "Kubernetes is the only thing you back up, and the bucket's encryption is
    enough for you."
  - "You want backups, schedules and restores declared as Kubernetes resources
    with no extra product."
  - "You need pod exec hooks to quiesce applications before a volume snapshot."
  - "You run OpenShift and want Red Hat's supported OADP, which builds on
    Velero."
  - "You rely on cloud provider disk snapshots that stay with your provider."
choose_plakar:
  - "You want backups encrypted on the client with keys only you hold, not a
    shared default key."
  - "You want nothing permanent and privileged running in the cluster you are
    protecting."
  - "You back up etcd, VMs, databases or file servers too, and want one tool and
    one store."
  - "You want to restore a volume's files outside Kubernetes, into S3, SFTP or a
    directory."
  - "You want a web UI to browse and diff cluster snapshots before you restore."
faq:
  - q: "Is Plakar a replacement for Velero?"
    a:
      "For Kubernetes resources, and for persistent volumes backed up one PVC at
      a time, yes. Velero captures a namespace and all its volumes in one
      backup; with Plakar you script that sequence. Plakar adds client-side
      encryption, etcd snapshots, restore outside Kubernetes and the rest of
      your estate in the same store. Velero adds a scheduler, pod exec hooks and
      a fully Kubernetes-native workflow with CRDs. You can run both side by
      side and compare restores on the same cluster."
  - q: "Does Velero encrypt backups?"
    a:
      "Not by itself. Velero's docs say it relies on the encryption of the
      object store and snapshot systems for resource backups and snapshots.
      Volume data written through Kopia, by file system backup or CSI data
      movement, is encrypted with a static, common key for all repositories,
      derived from a password in the velero-repo-credentials Secret. Change that
      password before the first backup if you want your own."
  - q: "Does Plakar need anything installed in the cluster?"
    a:
      "No. Plakar connects with a kube config, like kubectl, and only starts a
      temporary helper pod to read or write volume data. It needs RBAC
      permissions for the operations you run; the docs give least-privilege
      roles. Plakar can also run inside a pod using its ServiceAccount."
  - q: "Can I migrate a namespace to another cluster with Plakar?"
    a:
      "Yes. Back up the namespace, then restore it with the destination
      connector pointed at the other cluster, under the same or a new namespace
      name. Plakar creates the namespace if it is missing and leaves
      cluster-scoped resources out when restoring under a new name. Volume
      contents restore into a new or existing PVC."
  - q: "Does Plakar back up etcd?"
    a:
      "Yes, with a separate etcd connector that takes a snapshot from any
      reachable etcd node. This applies to self-managed clusters; managed
      Kubernetes services such as EKS, AKS and GKE do not expose etcd, so
      resource backups through the API are the option there, for both Plakar and
      Velero."
  - q: "How mature is Plakar compared with Velero?"
    a:
      "Velero has years of production use, a larger community and the backing of
      Broadcom, Red Hat and Microsoft maintainers. Plakar 1.0 shipped in May
      2025 after an independent review of its cryptography, and its Kubernetes
      connector is newer. If track record is your first criterion, Velero is the
      safer pick today. Plakar's answer is proof over promises: check any
      snapshot without restoring, read the code, read the review."
sources:
  - label: "Introducing Plakar v1.0 (May 2025)"
    url: "https://www.plakar.io/posts/2025-05-01/introducing-plakar-v1.0-to-redefine-open-source-data-protection-with-3m-funding/"
  - label: "Plakar Kubernetes integration docs"
    url: "https://www.plakar.io/docs/community/main/integrations/kubernetes/"
  - label: "Plakar etcd integration docs"
    url: "https://www.plakar.io/docs/community/main/integrations/etcd/"
  - label: "Plakar Kubernetes connector source"
    url: "https://github.com/PlakarKorp/integrations/tree/main/k8s"
  - label: "Plakar cryptography review by Jean-Philippe Aumasson (2025)"
    url: "https://www.plakar.io/posts/2025-02-28/audit-of-plakar-cryptography/"
  - label: "Velero repository (README, license, CNCF sandbox)"
    url: "https://github.com/velero-io/velero"
  - label: "Velero v1.19.0 release notes"
    url: "https://github.com/velero-io/velero/releases/tag/v1.19.0"
  - label: "Velero maintainers"
    url: "https://github.com/velero-io/velero/blob/main/MAINTAINERS.md"
  - label: "Velero 1.19: how Velero works"
    url: "https://velero.io/docs/v1.19/how-velero-works/"
  - label: "Velero 1.19: file system backup (node agent, encryption key)"
    url: "https://velero.io/docs/v1.19/file-system-backup/"
  - label: "Velero 1.19: CSI snapshot data movement"
    url: "https://velero.io/docs/v1.19/csi-snapshot-data-movement/"
  - label: "Velero 1.19: backup storage locations (encryption)"
    url: "https://velero.io/docs/v1.19/locations/"
  - label: "Velero 1.19: backup reference (schedules, immutability)"
    url: "https://velero.io/docs/v1.19/backup-reference/"
  - label: "Velero 1.19: backup hooks"
    url: "https://velero.io/docs/v1.19/backup-hooks/"
  - label: "Velero 1.19: restore reference"
    url: "https://velero.io/docs/v1.19/restore-reference/"
  - label: "Velero 1.19: cluster migration"
    url: "https://velero.io/docs/v1.19/migration-case/"
  - label: "Velero 1.19: supported providers"
    url: "https://velero.io/docs/v1.19/supported-providers/"
  - label: "Velero 1.19: RBAC"
    url: "https://velero.io/docs/v1.19/rbac/"
  - label: "Velero 1.19: customize installation (privileged node agent)"
    url: "https://velero.io/docs/v1.19/customize-installation/"
  - label: "Velero 1.19.0 release notes, block data mover"
    url: "https://github.com/velero-io/velero/releases/tag/v1.19.0"
  - label: "Velero 1.19 backup reference, immutability limitation"
    url: "https://velero.io/docs/v1.19/backup-reference/"
  - label: "OADP features and plugins (OKD)"
    url: "https://docs.okd.io/latest/backup_and_restore/application_backup_and_restore/oadp-features-plugins.html"
  - label: "Plakar Kubernetes connector, volume backup scope"
    url: "https://github.com/PlakarKorp/integrations/issues/55"
  - label: "KubeVirt Velero plugin"
    url: "https://github.com/kubevirt/kubevirt-velero-plugin"
  - label: "Red Hat OADP Data Mover (OKD 4.20)"
    url: "https://docs.okd.io/4.20/backup_and_restore/application_backup_and_restore/installing/about-oadp-data-mover.html"
---
