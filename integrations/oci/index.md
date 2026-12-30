# Store encrypted, deduplicated backups in the OCI registry you already run

Use the container registry you already run to store Plakar backups. Plakar pushes its store to the registry as OCI artifacts, deduplicated and encrypted by default, behind the registry's own authentication.


## Why using an OCI registry for backup storage makes sense

Modern infrastructure teams already operate OCI registries as critical,
highly-available systems. Extending that infrastructure to backup storage
removes a storage service to run, and reuses what you already set up:

- **Registry authentication**: Plakar signs in with a username and password, an
  access token, a bearer token or the registry's token service. No new
  credential system.
- **Registry replication**: if your registry mirrors or geo-replicates
  repositories, the backup repository follows.
- **Standard HTTPS**: Plakar only talks to the registry's HTTPS API, often
  already allowed in firewalled and air-gapped environments.

## What happens when backup storage is coupled to your primary infrastructure

Storing backups in the same system they are meant to protect defeats the purpose
of having a backup. OCI registries offer a natural separation point:

- **Isolated namespaces**: Backup data lives in a dedicated repository, separate
  from container images and application artifacts.
- **Independent credentials**: A dedicated registry account, scoped to the
  backup repository where your registry allows it, limits the blast radius if
  credentials leak.
- **Cross-provider portability**: Any registry that implements the OCI
  Distribution Specification and allows deletes can hold the store, so backups
  can live with a different provider than your primary workloads.

## How Plakar uses OCI registries as a backup backend

Plakar stores each object of its repository (configuration, packfiles, states
and locks) as a tagged OCI manifest with one layer, and pushes it to the
registry over its HTTPS API:

- **Storage Connector**: Initialize a Kloset store directly in an OCI registry
  and back up any source (file systems, databases, containers, or cloud storage)
  into it.

Backed by Plakar's encryption and deduplication pipeline, every snapshot is
deduplicated and, by default, encrypted before it leaves your machine. In an
encrypted store, the registry never sees plaintext data.

Restores read the data back with HTTP range requests. The registry must allow
deletes: Plakar removes its locks, maintenance removes unused packfiles, and the
registry's garbage collection reclaims the space.

