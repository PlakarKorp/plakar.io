

# Plakar: v1.1.x (latest: v1.1.8)

This documentation covers all releases in the `v1.1.x` major, from `v1.1.0`
through `v1.1.8`.






## [Getting Started](https://www.stg.plakar.io/docs/community/v1.1.0/quickstart/index.md)

- [Overview](https://www.stg.plakar.io/docs/community/v1.1.0/quickstart/overview/index.md): A powerful backup tool with deduplication, end-to-end encryption, and flexible integrations for most data sources.
- [Installation](https://www.stg.plakar.io/docs/community/v1.1.0/quickstart/installation/index.md): Install Plakar and verify your installation.
- [Quickstart](https://www.stg.plakar.io/docs/community/v1.1.0/quickstart/first-backup/index.md): Get started with plakar: create your first backup, verify integrity, restore, and use the UI.
- [Synchronize multiple copies](https://www.stg.plakar.io/docs/community/v1.1.0/quickstart/synchronize-copies/index.md): Create a second copy of your Kloset Store to improve the durability of your backups.
- [Backup non-filesystem data](https://www.stg.plakar.io/docs/community/v1.1.0/quickstart/backup-non-filesystem-data/index.md): Create a backup for your non-filesystem data. In this guide, we will back up an S3 bucket but this logic applies to any connector supported by plakar.


## [Guides](https://www.stg.plakar.io/docs/community/v1.1.0/guides/index.md)

- [Scheduling Backups](https://www.stg.plakar.io/docs/community/v1.1.0/guides/setup-scheduler-daily-backups/index.md): Automate Plakar backups with your operating system&rsquo;s native scheduler: cron, systemd timers, launchd, or Windows Task Scheduler.
- [Importing Configurations](https://www.stg.plakar.io/docs/community/v1.1.0/guides/importing-configurations/index.md): Learn how to import configurations for stores, sources, and destinations in Plakar using the import command.
- [Creating a Kloset Store](https://www.stg.plakar.io/docs/community/v1.1.0/guides/create-kloset-repository/index.md): Create a Kloset Store on the filesystem using Plakar.
- [Serving a Kloset Store over the Network](https://www.stg.plakar.io/docs/community/v1.1.0/guides/serving-a-kloset-store-over-the-network/index.md): Expose a Kloset Store over HTTP using the plakar server command.
- [Excluding files from a backup](https://www.stg.plakar.io/docs/community/v1.1.0/guides/excluding-files-from-a-backup/index.md): Learn how to exclude files from a backup in Plakar
- [Retrieving secrets via external command](https://www.stg.plakar.io/docs/community/v1.1.0/guides/retrieve-passphrase-kloset-store/index.md): The passphrase for accessing an encrypted Kloset Store can be stored in the environment, a file, or in the configuration. It can also be retrieved via an external command, for example your password manager.
- [Logging In to Plakar](https://www.stg.plakar.io/docs/community/v1.1.0/guides/logging-in-to-plakar/index.md): Log in to unlock optional features like pre-built package installation and alerting.
- [Managing packages](https://www.stg.plakar.io/docs/community/v1.1.0/guides/managing-packages/index.md): How to install, upgrade, and remove Plakar integration packages.
- [Pruning snapshots](https://www.stg.plakar.io/docs/community/v1.1.0/guides/using-plakar-prune/index.md): Remove old snapshots from a Kloset store using age, tags, or retention policies.
- [Using Plakar UI](https://www.stg.plakar.io/docs/community/v1.1.0/guides/using-plakar-ui/index.md): Learn how to start and use the Plakar UI to browse snapshots, restore files, manage integrations, and view alerts.
- [Managing passphrases](https://www.stg.plakar.io/docs/community/v1.1.0/guides/managing-passphrases/index.md): How Kloset store passphrases work in Plakar and how to change the passphrase used by a Kloset store.
- [MySQL](https://www.stg.plakar.io/docs/community/v1.1.0/guides/mysql/index.md): Guides on backing up and restoring MySQL database
- [PostgreSQL](https://www.stg.plakar.io/docs/community/v1.1.0/guides/postgres/index.md): Guides on backing up and restoring PostgreSQL databases
- [OVHcloud](https://www.stg.plakar.io/docs/community/v1.1.0/guides/ovhcloud/index.md): Guides on running backups in OVHcloud
- [Exoscale](https://www.stg.plakar.io/docs/community/v1.1.0/guides/exoscale/index.md): Guides on running backups in Exoscale


## [Integrations](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/index.md)

- [S3](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/s3/index.md): Back up and restore S3 buckets with Plakar.
- [SFTP / SSH](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/sftp/index.md): Back up and restore remote directories over SFTP/SSH, and host Kloset stores on remote SFTP servers.
- [HTTP(S)](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/http/index.md): Install and configure the HTTP(S) integration for Plakar.
- [Rclone](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/rclone/index.md): Back up and restore cloud storage reached through Rclone, and host Kloset stores in it.
- [Dropbox](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/dropbox/index.md): Back up and restore your Dropbox with Plakar, and host Kloset stores in Dropbox.
- [iCloud Drive](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/iclouddrive/index.md): Back up and restore your iCloud Drive with Plakar, and host Kloset stores in iCloud Drive.
- [Koofr](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/koofr/index.md): Back up and restore your Koofr with Plakar, and host Kloset stores in Koofr.
- [Google Drive](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/googledrive/index.md): Back up and restore your Google Drive with Plakar, and host Kloset stores in Google Drive.
- [OneDrive](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/onedrive/index.md): Back up and restore your OneDrive with Plakar, and host Kloset stores in OneDrive.
- [OpenDrive](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/opendrive/index.md): Back up and restore OpenDrive data with Plakar, and host Kloset stores in OpenDrive.
- [Proton Drive](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/protondrive/index.md): Back up and restore your Proton Drive with Plakar, and host Kloset stores in Proton Drive.
- [Proxmox](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/proxmox/index.md): Back up and restore Proxmox virtual machines and containers with Plakar.
- [Kubernetes](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/kubernetes/index.md): Back up and restore Kubernetes resources and persistent volumes with Plakar.
- [etcd](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/etcd/index.md): Back up etcd clusters with Plakar.
- [PostgreSQL](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/postgres/index.md): Back up and restore PostgreSQL databases with Plakar using logical dumps, AWS IAM authentication, or physical base backups.
- [MySQL / MariaDB](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/mysql/index.md): Back up and restore MySQL and MariaDB databases with Plakar using logical dumps from mysqldump and mariadb-dump, including Google Cloud SQL.
- [Azure Blob Storage](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/azblob/index.md): Back up and restore Azure Blob Storage containers with Plakar.
- [Google Cloud Storage](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/gcs/index.md): Back up and restore Google Cloud Storage buckets with Plakar.
- [OCI Registry](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/oci/index.md): Use an OCI registry as a Kloset store backend with Plakar.
- [WebDAV](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/webdav/index.md): Back up and restore WebDAV remotes with Plakar.
- [TAR](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/tar/index.md): Import TAR archives into a Kloset store with Plakar.
- [STDIO](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/stdio/index.md): Back up from stdin and restore to stdout or stderr with Plakar.
- [FTP](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/ftp/index.md): Back up remote directories over FTP, and restore snapshots to FTP destinations.
- [IMAP](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/imap/index.md): Back up and restore mailboxes over IMAP.
- [Windows VSS](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/vss/index.md): Back up and restore live Windows systems through Volume Shadow Copy Service.
- [Microsoft SQL Server](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/mssql/index.md): Back up and restore a Microsoft SQL Server installation on a live Windows host.
- [Microsoft Active Directory](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/msad/index.md): Back up and restore Windows System State of Active Directory Domain Controllers with Plakar.
- [SMB / CIFS](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/smb/index.md): Back up and restore SMB shares with Plakar.
- [NFS](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/nfs/index.md): Back up and restore NFS exports with Plakar.
- [MongoDB](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/mongodb/index.md): Back up and restore MongoDB databases with Plakar.
- [VMware](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/vmware/index.md): Back up and restore VMware vSphere virtual machines with Plakar.
- [Scaleway](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/scaleway/index.md): Back up and restore Scaleway instances, block volumes and Secret Manager secrets with Plakar.
- [OpenStack](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/openstack/index.md): Back up and restore OpenStack Nova servers and Cinder volumes with Plakar.
- [OpenShift](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/openshift/index.md): Back up and restore OpenShift resources, persistent volumes and OpenShift Virtualization virtual machines with Plakar.
- [SQLite](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/sqlite/index.md): Host a Kloset store in a single SQLite database file.
- [LDAP](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/ldap/index.md): Back up an LDAP directory with Plakar.
- [Filesystem](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/fs/index.md): Back up and restore local or mounted filesystems, and keep Kloset stores on them, with Plakar.
- [PTAR](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/ptar/index.md): Package data into a single portable Kloset archive and read it back with Plakar.
- [Notion](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/notion/index.md): Back up and restore your Notion workspace with Plakar.
- [OVHcloud](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/ovhcloud/index.md): Back up and restore OVHcloud Public Cloud instances and Block Storage volumes with the OpenStack integration.
- [Oracle Database](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/oracle/index.md): Back up and restore an Oracle container database with RMAN.
- [HashiCorp Vault](https://www.stg.plakar.io/docs/community/v1.1.0/integrations/vault/index.md): Back up and restore a HashiCorp Vault cluster with Plakar.


## [Explanations](https://www.stg.plakar.io/docs/community/v1.1.0/explanations/index.md)

- [How Plakar Works](https://www.stg.plakar.io/docs/community/v1.1.0/explanations/how-plakar-works/index.md): Understand the core architecture and data processing pipeline behind Plakar, including Kloset stores, chunking, deduplication, compression, encryption, and snapshot management
- [Should you push or pull backups](https://www.stg.plakar.io/docs/community/v1.1.0/explanations/should-you-pull-or-push-backups/index.md): Understand the difference between push and pull backup models, and how Plakar supports both.
- [How many Kloset Stores should you create](https://www.stg.plakar.io/docs/community/v1.1.0/explanations/how-many-kloset-stores/index.md): Understand how deduplication, data similarity, and security requirements affect the number of Kloset Stores you should use.
- [Why multiple backup copies matter](https://www.stg.plakar.io/docs/community/v1.1.0/explanations/why-several-copies/index.md): Understand why multiple backup copies drastically reduce the risk of data loss, and how this leads to the 3‑2‑1 backup strategy.
- [Why you need to backup your SaaS](https://www.stg.plakar.io/docs/community/v1.1.0/explanations/why-should-i-backup-my-saas/index.md): Understand why cloud services do not replace backups, and why SaaS data requires independent protection.
- [How Maintenance Works](https://www.stg.plakar.io/docs/community/v1.1.0/explanations/how-maintenance-works/index.md): Understand how Plakar stores backup data in chunks and packfiles, why deleting a snapshot does not immediately free space, and how the maintenance process safely reclaims unused storage.


## [References](https://www.stg.plakar.io/docs/community/v1.1.0/references/index.md)

- [Command line syntax](https://www.stg.plakar.io/docs/community/v1.1.0/references/command-line-syntax/index.md): How Plakar commands are structured, why flag order matters, and how to get help from the CLI.
- [Go Kloset SDK](https://www.stg.plakar.io/docs/community/v1.1.0/references/go-kloset-sdk/index.md): Go SDK reference for building Plakar integrations.
- [Commands](https://www.stg.plakar.io/docs/community/v1.1.0/references/commands/index.md): Reference for all Plakar commands. Browse detailed documentation for each command, including usage, options, and examples. Access help online or directly from your terminal.


## [Community](https://www.stg.plakar.io/docs/community/v1.1.0/community/index.md)




