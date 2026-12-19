---
title: "Plakar vs Acronis"
slug: "acronis"
description:
  "Plakar Control Plane compared with Acronis Cyber Protect 17 Update 2: open
  engine and open format against full-machine imaging with security tools in the
  agent. Dated sources; the page says where Acronis wins."
summary:
  "Acronis leads on machine imaging, Windows and endpoint security, while Plakar
  offers an open format, policies as code and cloud-native connectors."
track: "enterprise"
plakar_product: "Plakar Control Plane"
plakar_version: "Control Plane 1.1.5, Plakar 1.1.8"
competitor: "Acronis Cyber Protect"
competitor_short: "Acronis"
competitor_version: "17 Update 2"
verified: "2026-12-18"
verdict:
  "Acronis images whole machines, recovers them to bare metal or to another
  hypervisor, and puts antimalware and patching in the same agent. Its cloud
  edition is a multi-tenant service that hosting providers resell. Plakar
  Control Plane gives you an open engine, an open data format you can read
  without the vendor, and policies as code. Pick Acronis for Windows fleets,
  Hyper-V and Nutanix, Microsoft 365, or backup bought as a service. Pick Plakar
  when you want backups that open source software can restore, policies in Git,
  and Kubernetes, OpenStack and KubeVirt in one open engine."
highlights:
  - title: "Open engine, open format"
    text:
      "Plakar and its engine (Kloset) are ISC licensed. Open source Plakar reads
      and restores every store Control Plane writes. Acronis writes proprietary
      TIBX files. Without a management server you read them with Acronis's own
      tools: an agent, bootable media or the tibxread command."
  - title: "Kubernetes, OpenStack and KubeVirt"
    text:
      "Plakar backs up Kubernetes resources and volumes, KubeVirt VMs, and
      OpenStack Nova and Cinder through its own connectors. None of the three is
      on the supported platforms lists of Cyber Protect 17 or Cyber Protect
      Cloud. VMs there need an agent inside each guest."
  - title: "Policies as code"
    text:
      "Plakar ships a Terraform provider, an Ansible collection and a Kubernetes
      Operator with CRDs. Acronis has a REST API with sample scripts, the
      acrocmd command line and JSON export of protection plans, but no Terraform
      provider in the registry."
table:
  - section: "Architecture and licensing"
    rows:
      - capability: "Self-hosted control plane"
        hint: "Where the management layer runs"
        plakar:
          {
            status: "yes",
            note:
              "Virtual appliance (AMI, OVA, qcow2, ISO) in your infrastructure.
              Only licence metrics go to plakar.io.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Management server on Windows, Linux, Docker or the All-in-One
              appliance (Rocky Linux 10, for ESXi), online or air-gapped. The
              cloud deployment and Cyber Protect Cloud are hosted by Acronis.",
          }
      - capability: "Open source engine and format"
        hint: "Can you read your backups without the vendor?"
        plakar:
          {
            status: "yes",
            note:
              "Plakar, its Kloset engine and the Edge agent are ISC. Control
              Plane, the Operator and six connectors (Windows VSS, SQL Server,
              Active Directory, VMware, Scaleway, Oracle) are closed, but write
              standard Kloset stores open source Plakar can restore.",
          }
        competitor:
          {
            status: "no",
            note:
              "Proprietary TIBX format, one file per backup chain. tibxread,
              Acronis's own tool installed with the agents, lists recovery
              points and streams disks without the management server.",
          }
      - capability: "Free tier"
        plakar:
          {
            status: "yes",
            note:
              "Open source Plakar is free. Control Plane Free plan covers up to
              500 GB of managed data.",
          }
        competitor:
          {
            status: "no",
            note:
              "No free edition listed. 30-day trial with all features.
              Subscription licences; perpetual licences are legacy.",
          }
  - section: "Storage engine and security"
    rows:
      - capability: "Deduplication scope"
        plakar:
          {
            status: "yes",
            note:
              "Content-defined chunking across everything in a store. Not across
              stores.",
          }
        competitor:
          {
            status: "partial",
            note:
              "Client-side dedup inside each TIBX backup chain, always on.
              Cross-machine dedup needs a storage node managed location, which
              uses the legacy format and skips encrypted backups.",
          }
      - capability: "Client-side encryption, storage never sees keys"
        plakar:
          {
            status: "yes",
            note:
              "AES-256-GCM-SIV, Argon2id, on by default, independently audited
              in 2025. Encrypted where the task runs (Control Plane or an Edge)
              before data reaches storage; plakar.io never sees plaintext.",
          }
        competitor:
          {
            status: "partial",
            note:
              "AES-256-GCM on the agent, on by default in protection plans.
              Console services use plan passwords (backup scanning, console
              recovery). In Cyber Protect Cloud only Compliance mode keeps them
              on the device, and it turns off console recovery.",
          }
      - capability: "Immutability"
        plakar:
          {
            status: "partial",
            note:
              "Relies on object lock on the storage backend. Legal hold inside
              Control Plane blocks deletion through Plakar.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Governance or Compliance mode on Acronis cloud storage or Acronis
              Cyber Infrastructure 6.0.1 and later. S3 Object Lock on public
              cloud buckets and legal hold in cloud deployments.",
          }
      - capability: "RBAC, MFA and audit log"
        plakar:
          {
            status: "partial",
            note:
              "Org-scoped RBAC with 20 roles, enforceable TOTP 2FA, OIDC single
              sign-on, audit log, webhooks to SIEM. No SAML yet.",
          }
        competitor:
          {
            status: "yes",
            note:
              "On premises: built-in roles from administrator to restore
              operator, units, Active Directory sign-in, SIEM forwarding. Cyber
              Protect Cloud adds custom roles, TOTP 2FA, SAML SSO through Entra
              ID and a 180-day audit log.",
          }
      - capability: "Ransomware and anomaly detection"
        plakar:
          {
            status: "no",
            note:
              "Not documented. Snapshots are tamper-evident and
              content-addressed.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Active Protection (behavioural ransomware detection) in every
              edition. Antimalware, backup scanning, safe recovery and patch
              management depending on edition.",
          }
  - section: "Workloads and integrations"
    rows:
      - capability: "Hypervisors"
        plakar:
          {
            status: "partial",
            note:
              "VMware vSphere (agentless), Proxmox VE, OpenStack, KubeVirt and
              OpenShift Virtualization. No Hyper-V or Nutanix AHV.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Agentless for VMware vSphere up to 9.0, Hyper-V, Nutanix AHV,
              Proxmox VE 8.2 and later, Scale Computing, oVirt and Virtuozzo.
              Xen and KVM through an agent in the guest. No OpenStack listed.",
          }
      - capability: "Kubernetes"
        plakar:
          {
            status: "yes",
            note:
              "Native connectors for Kubernetes and OpenShift (resources, CSI
              snapshots, PVCs, KubeVirt VMs) plus an Operator with backup,
              restore, sync and check CRDs, one-off or recurring.",
          }
        competitor:
          {
            status: "no",
            note:
              "Not on the supported platforms list of Cyber Protect 17 or Cyber
              Protect Cloud. Proxmox and Virtuozzo containers are covered.",
          }
      - capability: "Databases"
        plakar:
          {
            status: "partial",
            note:
              "PostgreSQL, MySQL/MariaDB, MongoDB (open), SQL Server and Oracle
              (closed source, free in Plakar Community), etcd. Oracle is a
              single-instance CDB through RMAN, no RAC. No SAP HANA or Db2.",
          }
        competitor:
          {
            status: "partial",
            note:
              "SQL Server and Exchange, Oracle 11g to 21c single-instance, SAP
              HANA 2.0 with one tenant database, MySQL and MariaDB on Linux
              (Cyber Protect Cloud). No PostgreSQL or MongoDB agent listed.",
          }
      - capability: "Windows and Active Directory"
        plakar:
          {
            status: "partial",
            note:
              "Windows VSS, and Active Directory as System State backups of
              domain controllers. No object-level restore or automated forest
              recovery. Closed source, free in Plakar Community.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Windows agent with VSS, plus an agent for Windows on ARM. Domain
              controllers through application-aware backup, restored as a whole
              machine. Entra ID backup in cloud deployments.",
          }
      - capability: "SaaS apps and cloud drives"
        plakar:
          {
            status: "partial",
            note:
              "Notion (beta) and IMAP mailboxes. Microsoft 365 coming soon. The
              Google Drive, OneDrive, Dropbox and iCloud connectors are in
              Plakar Community. No SharePoint or Salesforce connector.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Microsoft 365 (Exchange Online, OneDrive, SharePoint Online,
              Teams) and Google Workspace, in cloud deployments only. The local
              Agent for Office 365 left the installer in 17 Update 2.",
          }
      - capability: "Storage targets"
        plakar:
          {
            status: "yes",
            note:
              "S3 and any S3-compatible, Azure Blob, Google Cloud Storage, SFTP
              and OCI registry. No tape.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Local and network folders (SMB, NFS), SFTP, tape, Acronis cloud
              storage, and S3, Azure or Swift through Acronis Cyber
              Infrastructure. Cyber Protect Cloud also writes to S3-compatible
              buckets directly.",
          }
  - section: "Automation and restore"
    rows:
      - capability: "Infrastructure as code"
        plakar:
          {
            status: "yes",
            note:
              "Terraform provider, Ansible collection, Kubernetes Operator with
              CRDs, REST API with API keys, webhooks.",
          }
        competitor:
          {
            status: "partial",
            note:
              "REST API with OAuth 2.0 clients (Cyber Protect Cloud), sample
              scripts on GitHub, acrocmd command line, plans exported as JSON.
              No Terraform provider, no declarative policy model.",
          }
      - capability: "Restore anywhere"
        plakar:
          {
            status: "yes",
            note:
              "Any snapshot restores to any destination connector, for example a
              VM disk to S3 or a Kubernetes namespace into another cluster.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Cross-platform recovery between physical machines and VMware,
              Hyper-V, Nutanix, Proxmox and other hypervisors, Universal Restore
              for dissimilar hardware, Run as VM, conversion plans.",
          }
      - capability: "Automated restore drills"
        plakar:
          {
            status: "partial",
            note:
              "Scheduled integrity checks per policy verify snapshots without
              restoring. No automated boot-and-test lab.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Validation plans run a VM from each backup on ESXi or Hyper-V and
              check its heartbeat. Cyber Protect Cloud adds screenshot
              validation.",
          }
      - capability: "Browse a backup without restoring"
        plakar:
          {
            status: "yes",
            note:
              "Mount any snapshot as a read-only filesystem, diff two snapshots,
              cat a single file.",
          }
        competitor:
          {
            status: "yes",
            note:
              "Browse and recover files from the console. On Windows, mount
              volumes from local or SMB backups in File Explorer.",
          }
sections_intro:
  "The table is a start. These four points decide most Acronis versus Plakar
  evaluations."
sections:
  - heading: "Your server, Acronis's cloud or your provider's service"
    competitor_text:
      "Acronis Cyber Protect 17 runs its management server on Windows, on Linux,
      in Docker or as the All-in-One appliance, and works in an air-gapped
      network with offline activation. Its cloud deployment moves that server to
      an Acronis data center. Acronis Cyber Protect Cloud is the multi-tenant
      edition: service providers resell it, their customers and units sit below
      them in a tenant tree, and storage can be Acronis-hosted or
      partner-hosted. A provider's administrators can act inside a customer
      tenant it manages, backups included, unless the customer limits that
      access. Agents encrypt with AES-256-GCM. Outside Compliance mode, the
      console's services can use the passwords set in protection plans.
      Compliance mode keeps them on each device, and turns off console recovery,
      cloud-to-cloud and application backup, and disaster recovery."
    plakar_text:
      "Plakar Control Plane is a virtual appliance (AMI, OVA, qcow2, ISO) that
      you run in your own cloud account, data center or Kubernetes cluster. The
      only traffic to plakar.io is licence and consumption metrics. Encryption
      is on by default for every store, and the passphrase stays inside your own
      infrastructure, or in your secret manager. The storage backend and
      plakar.io only ever see ciphertext."
    bullets:
      - "Control Plane images for AWS, OVHcloud, Scaleway, Exoscale, GCP,
        Proxmox, vSphere and Kubernetes"
      - "Edges are open source (ISC) and poll Control Plane from inside your
        network"
      - "Data residency by country and legal hold are set per organization in
        Control Plane"
  - heading: "Reading your backups without Acronis"
    competitor_text:
      "Current backups are TIBX files, one per backup chain. Acronis publishes
      no format specification and documents no third-party reader. Reading a
      backup takes Acronis software: an agent, Acronis bootable media, or
      tibxread, a command-line tool installed with the Windows, Linux and Mac
      agents. tibxread lists recovery points, writes a backed-up disk to
      standard output and hashes it, without the management server, from local,
      SMB or Acronis cloud storage. Mounting a backup as a drive needs Agent for
      Windows and a local or SMB location. On a subscription licence, existing
      protection plans stop working when the term ends."
    plakar_text:
      "The Kloset format and Plakar are open source under the ISC licence.
      Control Plane writes standard Kloset stores. If you stop paying, open
      source Plakar still lists, verifies and restores every snapshot. You can
      also export a snapshot as a portable ptar archive."
    bullets:
      - "Engine source: github.com/PlakarKorp/plakar and
        github.com/PlakarKorp/kloset"
      - "Restore path without the vendor: install Plakar, open the store, run
        restore"
      - "Independent review of the engine's cryptography published in February
        2025"
  - heading: "Kubernetes, OpenStack and KubeVirt"
    competitor_text:
      "Acronis's supported virtualization platforms cover VMware, Hyper-V,
      Nutanix AHV, Proxmox VE, Scale Computing, oVirt, Virtuozzo and Cyber
      Frame, with agent-in-guest backup for Xen, KVM and others. OpenStack,
      Kubernetes and KubeVirt are on neither the Cyber Protect 17 list nor the
      Cyber Protect Cloud list. A VM on those platforms can be protected with an
      agent inside the guest, and is then treated as a physical machine. Proxmox
      VE is covered without agents in the guests since Cyber Protect 17, with
      Run as VM added in Update 1 and conversion plans in Update 2."
    plakar_text:
      "Plakar has its own connectors for OpenStack (Nova instances, Cinder
      volumes, Swift, Glance, Trove), Proxmox VE and Kubernetes, including
      KubeVirt VMs. They run with open source Plakar and with Control Plane. The
      Operator adds CRDs for cluster-native scheduling. The OpenStack connector
      reads the whole disk on every backup (only new chunks are stored) and
      refuses servers that boot from a volume."
    bullets:
      - "OpenStack connector 1.1.7 released November 2026"
      - "Kubernetes connector 1.1.14 with KubeVirt VMs, namespace remapping and
        mTLS"
      - "Operator CRDs: Source, Store, Destination, ScheduleBackup,
        ScheduleSync, ScheduleCheck, Restore"
  - heading: "Where Acronis is ahead today"
    competitor_text:
      "Acronis images whole Windows and Linux machines and recovers them to bare
      metal, to dissimilar hardware with Universal Restore, or to another
      hypervisor. Run as VM brings a backup online on ESXi, Hyper-V or Proxmox,
      and validation plans boot backups to check them. Active Protection against
      ransomware, antimalware, backup scanning and patch management run in the
      same agent, depending on edition. Hyper-V, Nutanix AHV, Scale Computing,
      Exchange, SAP HANA and tape are covered. Cloud deployments add Microsoft
      365, Google Workspace and Entra ID backup and TOTP 2FA, and Cyber Protect
      Cloud gives service providers a multi-tenant service to resell, with SAML
      single sign-on through Entra ID."
    plakar_text:
      "Control Plane verifies snapshots with scheduled check tasks but does not
      boot them. There is no ransomware or anomaly detection and no SAML single
      sign-on. Plakar SAS is ISO 27001 certified, but SOC 2 is still in
      progress. Hyper-V, Nutanix, SAP HANA and tape are not covered, and
      Microsoft 365 is coming soon. If those are must-haves, Acronis is the
      safer choice today."
choose_competitor:
  - "You protect Windows servers and endpoints and want full images with
    bare-metal recovery to dissimilar hardware."
  - "You run Hyper-V, Nutanix AHV or Scale Computing, or need Exchange, SAP HANA
    or tape."
  - "You want ransomware protection, antimalware and patching in the same agent
    as backup."
  - "You back up Microsoft 365 or Google Workspace and want it in the same
    console."
  - "You buy backup as a service from a hosting provider, or you are a provider
    that wants a multi-tenant service to resell."
choose_plakar:
  - "You want a backup format that open source software can read and restore,
    now and in ten years."
  - "You run Kubernetes, OpenStack or KubeVirt and want them in the same engine
    as your VMs and databases."
  - "You manage infrastructure as code and want backup policies in Git, applied
    by Terraform, Ansible or an Operator."
  - "You want end-to-end encryption where the storage provider and plakar.io
    never see plaintext."
  - "You want a self-hosted control plane with a free tier and an open source
    engine underneath."
faq:
  - q: "Is Plakar a replacement for Acronis?"
    a:
      "For VMware, Proxmox, OpenStack, Kubernetes, Linux, databases and cloud
      storage estates it can be; validate with a timed restore test on your
      data. For Windows fleets that rely on full images and bare-metal recovery,
      for Hyper-V, Nutanix or Microsoft 365, or for antimalware in the backup
      agent, Acronis still covers more."
  - q: "Can I restore Plakar backups without Plakar Control Plane?"
    a:
      "Yes. Control Plane writes standard Kloset stores. The open source Plakar
      lists, verifies and restores every snapshot without any licence."
  - q: "Can I read Acronis backups without Acronis software?"
    a:
      "Not according to Acronis's documentation. Backups are TIBX files with no
      published specification. tibxread, Acronis's own tool installed with the
      agents, lists recovery points and streams a backed-up disk without the
      management server. Agents and Acronis bootable media do full restores."
  - q: "Can I run Acronis without its cloud?"
    a:
      "Yes. Acronis Cyber Protect 17 has an on-premises deployment: the
      management server runs on Windows, Linux, Docker or the All-in-One
      appliance, and can be activated offline for air-gapped networks. Google
      Workspace backup and Microsoft 365 cloud backup need the cloud deployment.
      Acronis Cyber Protect Cloud, the edition service providers resell, is a
      hosted multi-tenant service."
  - q: "Does Acronis back up Kubernetes or OpenStack?"
    a:
      "Neither is on the supported platforms lists of Cyber Protect 17 or Cyber
      Protect Cloud. A VM on OpenStack or KubeVirt can be protected with an
      agent inside the guest, as a physical machine. Plakar has native
      connectors for Kubernetes, KubeVirt VMs and OpenStack."
  - q: "Are Acronis backups encrypted?"
    a:
      "Yes, by default in protection plans. The agent encrypts with AES-256-GCM
      under a key wrapped by a password-derived key, and a lost password cannot
      be recovered. In Cyber Protect Cloud, only Compliance mode keeps the
      passwords on the device, out of reach of cloud services, and it turns off
      console recovery and cloud-to-cloud backup. Plakar encrypts every store by
      default. Control Plane keeps the passphrase inside your own
      infrastructure, or reads it from your secret manager."
sources:
  - label: "Acronis Cyber Protect 17 release notes (Update 2, build 17.2.43636)"
    url: "https://dl.managed-protection.com/u/cyberprotect/rn/17/user/en-US/AcronisCyberProtect17_relnotes.htm"
  - label: "Acronis Cyber Protect 17, on-premises and cloud deployment"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/on-premises-deployment-cloud-deployment.html"
  - label: "Acronis Cyber Protect 17, types of management servers"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/types-management-servers.html"
  - label: "Acronis Cyber Protect 17, management server operating systems"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/management-server-for-on-premises-deployment-only.html"
  - label: "Acronis Cyber Protect 17, All-in-One appliance"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/appliance.html"
  - label: "Acronis Cyber Protect 17, editions and licensing"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/editions-and-licensing.html"
  - label:
      "Acronis Cyber Protect 17, backup format and in-archive deduplication"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/backup-format-acp.html"
  - label: "Acronis Cyber Protect 17, the tibxread tool"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/tool-tibxread-for-getting-backed-up-data.html"
  - label: "Acronis Cyber Protect 17, storage nodes"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/storage-nodes.html"
  - label: "Acronis Cyber Protect 17, deduplication restrictions"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/deduplication-restrictions.html"
  - label: "Acronis Cyber Protect 17, encryption"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/encryption.html"
  - label: "Acronis Cyber Protect 17, encryption in the protection plan"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/configuring-encryption-protection-plan.html"
  - label: "Acronis Cyber Protect 17, Security Administrator role"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/user-roles-security-admin.html"
  - label: "Acronis Cyber Protect 17, immutable storage"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/immutable-storage.html"
  - label: "Acronis Cyber Protect 17, units and administrative accounts"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/administrators-and-units.html"
  - label: "Acronis Cyber Protect 17, Active Protection settings"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/antivirus-and-antimalware-protection-settings.html"
  - label: "Acronis Cyber Protect 17, antimalware scan of backups"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/antimalware-scan-of-backups-acp.html"
  - label: "Acronis Cyber Protect 17, supported virtualization platforms"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/supported-virtualization-platforms.html"
  - label: "Acronis Cyber Protect 17, protection agents"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/agents.html"
  - label: "Acronis Cyber Protect 17, protecting Proxmox VMs and containers"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/protecting-proxmox-virtual-machines-containers.html"
  - label: "Acronis Cyber Protect 17, protecting Microsoft applications"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/protecting-microsoft-applications.html"
  - label: "Acronis Cyber Protect 17, supported Oracle Database versions"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/supported-oracle-database-versions.html"
  - label: "Acronis Cyber Protect 17, supported SAP HANA versions"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/supported-sap-hana-versions.html"
  - label: "Acronis Cyber Protect 17, Google Workspace (cloud deployment only)"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/protecting-google-workspace-data-acp.html"
  - label: "Acronis Cyber Protect 17, backup locations"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/selecting-destination.html"
  - label: "Acronis Cyber Protect 17, Acronis Cyber Infrastructure"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/about-cyber-infrastructure.html"
  - label: "Acronis Cyber Protect 17, cross-platform recovery"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/machine-migration.html"
  - label: "Acronis Cyber Protect 17, conversion to a virtual machine"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/conversion-to-virtual-machine.html"
  - label: "Acronis Cyber Protect 17, Run as VM (Instant Restore)"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/running-virtual-machine-from-backup-instant-restore.html"
  - label: "Acronis Cyber Protect 17, validation plans"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/validation-acp.html"
  - label: "Acronis Cyber Protect 17, mounting volumes from a backup"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/mounting-volumes-from-backup.html"
  - label:
      "Acronis Cyber Protect 17, actions with protection plans (JSON export)"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_17/actions-with-protection-plans.html"
  - label: "Acronis Cyber Protect command-line reference, acrocmd"
    url: "https://www.acronis.com/en/support/documentation/AcronisCyberProtect_16_Command_Line_Reference/command-line-utility-overview.html"
  - label: "Acronis Cyber Protect Cloud 26.11 release notes"
    url: "https://dl.acronis.com/u/baas/rn/26.11/en-US/AcronisCyberProtectCloud_relnotes.htm"
  - label: "Acronis Cyber Protect Cloud, Compliance mode"
    url: "https://www.acronis.com/en/support/documentation/CyberProtectionService/compliance-mode.html"
  - label: "Acronis Cyber Protect Cloud, Microsoft 365 backup options"
    url: "https://www.acronis.com/en/support/documentation/CyberProtectionService/comparison-backup-solutions-microsoft-365.html"
  - label: "Acronis Cyber Protect Cloud, protecting Google Workspace data"
    url: "https://www.acronis.com/en/support/documentation/CyberProtectionService/protecting-google-workspace-data.html"
  - label: "Acronis Cyber Protect Cloud, protecting MySQL and MariaDB"
    url: "https://www.acronis.com/en/support/documentation/CyberProtectionService/protecting-mysql-mariadb-data.html"
  - label: "Acronis Cyber Protect Cloud, S3-compatible backup locations"
    url: "https://www.acronis.com/en/support/documentation/CyberProtectionService/protecting-s3-public-clouds.html"
  - label:
      "Acronis Cyber Protect Cloud, validation plans (screenshot validation)"
    url: "https://www.acronis.com/en/support/documentation/CyberProtectionService/creating-validation-plan.html"
  - label: "Acronis Management Portal, user accounts and tenants"
    url: "https://www.acronis.com/en/support/documentation/ManagementPortal/user-accounts-and-tenants.html"
  - label: "Acronis Management Portal, two-factor authentication"
    url: "https://www.acronis.com/en/support/documentation/ManagementPortal/2fa.html"
  - label: "Acronis Management Portal, audit log"
    url: "https://www.acronis.com/en/support/documentation/ManagementPortal/audit-log.html"
  - label: "Acronis Management Portal, API clients"
    url: "https://www.acronis.com/en/support/documentation/ManagementPortal/managing-api-clients.html"
  - label:
      "Acronis Cyber Protect Cloud 24.03, Microsoft Entra ID single sign-on"
    url: "https://www.acronis.com/en-us/support/updates/changes.html?p=44426"
  - label: "Acronis GitHub organization (Cyber Platform API samples)"
    url: "https://github.com/acronis"
  - label: "Terraform registry, Acronis namespace"
    url: "https://registry.terraform.io/v2/providers?filter[namespace]=acronis"
  - label: "Plakar Oracle Database integration"
    url: "https://www.plakar.io/docs/community/main/integrations/oracle/"
  - label: "Plakar OpenStack connector, limits"
    url: "https://github.com/PlakarKorp/integrations/blob/main/openstack/README.md"
  - label: "Plakar Active Directory integration"
    url: "https://www.plakar.io/integrations/msad/"
  - label: "Plakar integrations list"
    url: "https://www.plakar.io/integrations/"
  - label: "Plakar Terraform provider"
    url: "https://registry.terraform.io/providers/plakarkorp/plakar/latest"
  - label: "Plakar cryptography review by Jean-Philippe Aumasson (2025)"
    url: "https://www.plakar.io/posts/2025-02-28/audit-of-plakar-cryptography/"
---
