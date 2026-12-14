





## [Plakar](https://www.plakar.io/changelog/plakar/index.md)

- [Plakar v1.1.8](index.md): A security release that rebuilds Plakar with Go 1.26.10 for the fix to CVE-2026-111943 in <code>crypto/x509</code>. Upgrading is strongly recommended. There are no functional changes from v1.1.7.
- [Plakar v1.1.7](index.md): A follow-up to the v1.1.6 authentication changes. Signing in from the Plakar UI now uses the confirmation code flow. This release also adds new <code>fs</code> exporter options and fixes backup lock handling and several Windows issues.
- [Plakar v1.1.6](index.md): A security release. Authenticating with <code>plakar login</code> now requires a confirmation code typed into the terminal that started it, and the API server stops accepting the previous flow on 18 September 2026.
- [Plakar v1.1.5](index.md): A security-focused patch release. Plakar now refuses to open an unencrypted Kloset store unless you opt in, plugins are signature-checked at install time, and the HTTP store and server were hardened.


## [Plakar Operator](https://www.plakar.io/changelog/plakar-operator/index.md)

- [Plakar Operator v0.1.0](index.md): Adapts the operator to the new plakman API and fixes Helm chart image tagging.
- [Plakar Operator v0.0.3](index.md): Adds a Restore CRD, TaskRun reporting, EdgeTags, and connector reachability checks.
- [Plakar Operator v0.0.2](index.md): Adds Destination, task, and multi-group CRDs, a Helm chart, and a full regression test suite backed by a fake control plane.


## [Terraform Provider](https://www.plakar.io/changelog/terraform-provider/index.md)

- [Terraform Provider v0.11.0](index.md): Adds secret providers, write-only fields, integrations, environments and data classes, and inventory synchronization.
- [Terraform Provider v0.11.1](index.md): Stops replacing a store or a connector when its resource is given by URN in one place and by name in another.
- [Terraform Provider v0.10.1](index.md): Fixes inventory resources lost when created together, and requires a store passphrase.
- [Terraform Provider v0.10.0](index.md): Adds organizations, members and grants.


## [Ansible Collection](https://www.plakar.io/changelog/ansible-collection/index.md)

- [Ansible Collection v0.10.0](index.md): Adds schedules, secret providers, integrations, environments and data classes, and supports Plakar Control Plane v0.19.0 and later.
- [Ansible Collection v0.9.3](index.md): The store module no longer creates a store that nothing encrypts.
- [Ansible Collection v0.9.1](index.md): First release of the plakarkorp.plakar collection.


## [VMware](https://www.plakar.io/changelog/vmware/index.md)

- [VMware v1.1.4](index.md): Adds the hotadd transport and makes auto the default, runs virt-v2v on the edge itself, keeps disk provisioning on spawn, and fixes restores that could damage the source virtual machine.


## [Notion](https://www.plakar.io/changelog/notion/index.md)

- [Notion v1.1.0](index.md): Rewrites the integration on Notion API version 2026-03-11, with files, comments and views, and restores as copies under a page.


## [HashiCorp Vault](https://www.plakar.io/changelog/vault/index.md)

- [HashiCorp Vault v1.1.13](index.md): Restores now fail when the snapshot cannot be staged locally.
- [HashiCorp Vault v1.1.11](index.md): Keeps TLS on with <code>insecure=false</code>, parses <code>force</code> as a boolean, and checks the Vault server when a secret provider is configured.


## [NFS](https://www.plakar.io/changelog/nfs/index.md)

- [NFS v1.1.5](index.md): Adds a storage connector to host Kloset stores on an NFS export.
- [NFS v1.1.4](index.md): Removes the <code>port</code> option.
- [NFS v1.1.3](index.md): Replaces existing files on restore and keeps directories created by a restore private.


## [OVHcloud](https://www.plakar.io/changelog/ovhcloud/index.md)

- [OVHcloud v1.1.0-beta.9](index.md): Moves to version 1.1.5 of the Plakar integration SDK.
- [OVHcloud v1.1.0-beta.8](index.md): Removes the instance and block storage connectors in favour of the OpenStack integration, and fixes the Secret Manager connection test.


## [Oracle Database](https://www.plakar.io/changelog/oracle/index.md)

- [Oracle Database v1.1.3](index.md): Makes the restore mode required.
- [Oracle Database v1.1.2](index.md): Adds staging on an NFS share, restore modes to recover to the last commit or clone a database, and clearer RMAN errors.
- [Oracle Database v1.1.1](index.md): Builds on integration SDK v1.1.5, and stops restores from looking for backup pieces at the paths they were staged in during the backup.


## [MongoDB](https://www.plakar.io/changelog/mongodb/index.md)

- [MongoDB v1.1.2](index.md): Backs up a single database, sets the authentication database, and fixes backups and restores that failed with an empty error.


## [SMB](https://www.plakar.io/changelog/smb/index.md)

- [SMB v1.1.5](index.md): A security release that keeps restores inside the restore root.
- [SMB v1.1.4](index.md): A security release that requires message signing and hardens restores.


## [OpenShift](https://www.plakar.io/changelog/openshift/index.md)

- [OpenShift v1.1.1](index.md): First stable release. Backs up and restores OpenShift manifests, PVC contents and OpenShift Virtualization virtual machines, and discovers them for Plakar Control Plane.


## [SQLite](https://www.plakar.io/changelog/sqlite/index.md)

- [SQLite v1.1.0](index.md): Creates new repository databases with restricted permissions and reports failed writes, lock renewals and connection setup instead of ignoring them.


## [Azure Blob Storage](https://www.plakar.io/changelog/azblob/index.md)

- [Azure Blob Storage v1.1.0](index.md): First stable release of the Azure Blob Storage integration.


## [Filesystem](https://www.plakar.io/changelog/fs/index.md)

- [Filesystem v1.1.8](index.md): Adds options to skip restoring ownership, permissions and times, and fixes backups on Windows.
- [Filesystem v1.1.0-beta.7](index.md): Fixes a regression with <code>-ignore-file</code>.


## [HTTP](https://www.plakar.io/changelog/http/index.md)

- [HTTP v1.1.4](index.md): Refuses credentials over unverified TLS or in the URL without <code>insecure</code>, and rejects redirects to another host.
- [HTTP v1.1.3](index.md): Hardens HTTP connections, refuses tokens over plain HTTP by default, and adds a request timeout.


## [LDAP](https://www.plakar.io/changelog/ldap/index.md)

- [LDAP v1.1.0-beta.2](index.md): Refuses cleartext binds by default, fixes StartTLS, and adds the <code>ldap+starttls</code> protocol.


## [PostgreSQL](https://www.plakar.io/changelog/postgresql/index.md)

- [PostgreSQL v1.1.4](index.md): Reports errors while writing TLS certificate files instead of connecting with an incomplete file.
- [PostgreSQL v1.1.3](index.md): Adds parallel directory-format dumps and table exclusions, and documents the risk of restoring untrusted globals.
- [PostgreSQL v1.1.1](index.md): Validates database names before backup and removes temporary SSL keys when a connector fails to start.


## [PTAR](https://www.plakar.io/changelog/ptar/index.md)

- [PTAR v1.1.1](index.md): Hardens reading .ptar archives over HTTP.


## [Scaleway](https://www.plakar.io/changelog/scaleway/index.md)

- [Scaleway v1.1.15](index.md): Fails an instance or volume backup when a volume cannot be exported.
- [Scaleway v1.1.14](index.md): Deletes temporary snapshots and objects whatever the outcome of a run, waits for restored volumes, and dates snapshot metadata with the backup time.
- [Scaleway v1.1.12](index.md): Discovers managed MongoDB instances, and accepts a server ID in the instance source location.
- [Scaleway v1.1.11](index.md): Fixes restores that failed with a double close.


## [Tar](https://www.plakar.io/changelog/tar/index.md)

- [Tar v1.1.1](index.md): Fixes the handling of symbolic links and hard links in archives.


## [Kubernetes](https://www.plakar.io/changelog/k8s/index.md)

- [Kubernetes v1.1.11](index.md): Adds namespace remapping on restore, PVC ignore patterns, and cluster-level inventory entries.
- [Kubernetes v1.1.10](index.md): Adds KubeVirt VM support, Block PVC, namespace filtering, and mTLS between Plakar and the pod.
- [Kubernetes v1.1.9](index.md): Secures pod communication with mTLS, adds a readiness probe, and hardens resource cleanup and error handling.
- [Kubernetes v1.1.8](index.md): Makes kubeconfig optional in the schema.
- [Kubernetes v1.1.7](index.md): Fixes inventory endpoint paths, Root(), and PVC existence checks.
- [Kubernetes v1.1.6](index.md): Exposes the inventory schema for the Plakar Control Plane.
- [Kubernetes v1.1.5](index.md): Bundles the inventory and adds Endpoints to it.
- [Kubernetes v1.1.3](index.md): Fixes the PVC exporter validator and adds manifest classes.


## [FTP](https://www.plakar.io/changelog/ftp/index.md)

- [FTP v1.1.3](index.md): A security release. FTPS is now the default and restore sets file permissions.


## [MySQL](https://www.plakar.io/changelog/mysql/index.md)

- [MySQL v1.1.3](index.md): Reports errors while writing TLS certificate files instead of connecting with an incomplete file.
- [MySQL v1.1.0](index.md): Hardens Cloud SQL proxy support and dump filename validation.
- [MySQL v1.1.1](index.md): Adds SSL file parameters and skips account listing for single-database backups.


## [OpenStack](https://www.plakar.io/changelog/openstack/index.md)

- [OpenStack v1.1.7](index.md): Adds the <code>openstack_transfer</code> option and logs every resource created during a backup or restore.
- [OpenStack v1.1.6](index.md): Fixes stale instance backups and finds attached volumes on virtio-scsi servers.
- [OpenStack v1.1.5](index.md): Backs up and restores volumes through a direct attachment when plakar runs on a Nova server of the cloud.
- [OpenStack v1.1.4](index.md): Fixes volume backups on Cinder 2025.1 and older, and adds endpoint attributes to the inventory.
- [OpenStack v1.1.3](index.md): Updates dependencies.
- [OpenStack v1.1.2](index.md): Restores Nova servers onto an existing server, keeps the encryption key of restored volumes, and drops Glance images from the inventory.
- [OpenStack v1.1.1](index.md): Adds block storage and Nova instance backup and restore, and fixes encrypted volume handling.
- [OpenStack v1.1.0](index.md): First release. Backs up and restores Nova, Cinder, Swift, Trove, and Glance resources.


## [SFTP](https://www.plakar.io/changelog/sftp/index.md)

- [SFTP v1.1.9](index.md): A security release that hardens restores.
- [SFTP v1.1.8](index.md): Read-only OpenSSH servers can be used as a store again.
- [SFTP v1.1.7](index.md): Stores check for the rename extension they need, and <code>set_owner</code> keeps setuid and setgid bits.
- [SFTP v1.1.6](index.md): A rework of the integration with faster restores, host key verification and path containment checks.
- [SFTP v1.1.5](index.md): Adds the <code>set_owner</code> option and fixes hardlinks and Windows support.
- [SFTP v1.1.4](index.md): Backups record file ownership.


## [Rclone](https://www.plakar.io/changelog/rclone/index.md)

- [Rclone v1.1.2](index.md): Fixes a context lifecycle bug that could stall the rclone filesystem.
- [Rclone v1.1.1](index.md): Skips partially written files during backup.
- [Rclone v1.1.0](index.md): Full rewrite of the rclone integration with automated tests.


## [S3](https://www.plakar.io/changelog/s3/index.md)

- [S3 v1.1.12](index.md): Lowers memory use when listing large stores.
- [S3 v1.1.11](index.md): Retries requests that the server is slow to answer, which speeds up backups on providers with slow responses.
- [S3 v1.1.9](index.md): Limits the size of the store configuration read from a bucket and supports creating stores on Garage.
- [S3 v1.1.8](index.md): Adds ambient credentials, protects buckets with Object Lock from store re-creation, and makes <code>root</code> a prefix in every addressing mode.
- [S3 v1.1.7](index.md): Increases connection pool size and fixes prefix handling in virtual-host mode.
- [S3 v1.1.6](index.md): Adds optional region configuration, retry logic, and fixes silent errors during listing.



