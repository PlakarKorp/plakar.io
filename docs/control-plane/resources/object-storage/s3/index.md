
# S3

S3 resources represent bucket-based object storage exposed via the S3 protocol.
This includes AWS S3, Scaleway Object Storage, MinIO, and any other
S3-compatible storage system.

## Inventory Management

[Managed inventories](../../inventories#managed-inventories) can discover S3
buckets automatically for AWS, Scaleway and OVHcloud once the
[required IAM permissions](#permissions) are configured. For S3-compatible
endpoints not covered by managed discovery, such as Garage, you can instead set
up a [self-managed inventory](../../inventories/self-managed) and add the S3
resource manually.

### Adding S3 as a resource

When using a self-managed inventory, register the resource with `Object Storage`
as the class and `S3` as the subclass. For the endpoint, use the bucket's
hostname or URL, for example `xxxx.s3.eu-west-3.amazonaws.com` on AWS and
`https://s3.fr-par.scw.cloud` on Scaleway. OVHcloud offers both a virtual host
style URL `https://xxxx.s3.eu-west-par.io.cloud.ovh.net` and a normal URL
`https://s3.eu-west-par.io.cloud.ovh.net`. See
[resources documentation](../../resources) for more information on how to set up
resources on a self-managed inventory.

#### Backup flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart TD
  subgraph S3["S3 Bucket (source)"]
    Objects["Objects"]
  end

  subgraph Plakar["Plakar Control Plane"]
    Source["S3 Source app"]
    Backup["Backup process<br/>Encrypt & deduplicate"]
  end

  Store["Kloset Store"]

  Source -->|"read objects"| Objects
  Objects --> Backup
  Backup --> Store
{{< /mermaid >}}
<!-- prettier-ignore-end -->

#### Restore flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart TD
  Store["Kloset Store"]

  subgraph Plakar["Plakar Control Plane"]
    Destination["S3 Destination app"]
    Restore["Restore process"]
  end

  subgraph S3["S3 Bucket (destination)"]
    Objects["Objects"]
  end

  Store --> Restore
  Destination --> Restore
  Restore -->|"write objects"| Objects
{{< /mermaid >}}
<!-- prettier-ignore-end -->

## Authentication

An S3 app authenticates in one of two ways. With **Access Key** and **Secret
Access Key** set, it uses those static credentials. With both left empty, it
uses ambient credentials, the IAM role of the AWS environment its task runs in:

- the IAM role attached to the EC2 instance, through its instance profile
- the task role of an ECS task
- the IAM role of an EKS pod, through IAM Roles for Service Accounts or Pod
  Identity

Ambient credentials let Plakar Control Plane reach S3 on AWS without storing any
keys. The credentials come from the machine that runs the task, so a task run on
an [edge](../../edges) uses the role of the edge rather than the role of Plakar
Control Plane. Whichever role is used needs the [permissions](#permissions)
listed below.

## Shared Configuration

The following settings are available when configuring source, store or
destination apps.

> [!NOTE]
>
> For S3 resources discovered by
> [managed inventories](../../inventories#managed-inventories), most of these
> fields are already pre-filled and do not need to be set manually.

- **Access Key**: Optional. The access key used to authenticate with the S3
  endpoint. See [Authentication](#authentication).
- **Secret Access Key**: Optional. The secret access key used to authenticate
  with the S3 endpoint. See [Authentication](#authentication).
- **Root**: The bucket path prefix Plakar Control Plane uses when reading and
  writing objects. When the bucket name is not part of the hostname, the bucket
  name needs to be provided here as a path prefix, for example `/bucket-name`
  for Scaleway. When the bucket name is already in the hostname for example on
  AWS, this can be left as `/`.
- **Endpoint**: The S3 service URL. Only needed when the bucket name contains a
  dot, which breaks virtual host-style URL resolution. For example, for an AWS
  S3 bucket named `eu.mybucket`, set this to `https://s3.amazonaws.com` and
  enable Virtual Host. This is not needed for Scaleway Object Storage.
- **Port**: The TCP port to connect on. Only needed when the endpoint runs on a
  non-standard port, for example `3900` for a local Garage instance. AWS S3 and
  Scaleway Object Storage use the standard HTTPS port and do not require this to
  be set.
- **Region**: The S3 region to use for request signing. Only needed for
  S3-compatible providers that reject the SDK's automatic region discovery.
- **SSE Customer Key**: A Base64-encoded 256-bit (32-byte) customer-provided
  AES-256 key for SSE-C server-side encryption. Only needed if the bucket is
  configured to require customer-provided encryption keys.
- **Virtual Host**: Tells Plakar Control Plane whether the bucket name is part
  of the hostname. For AWS S3, the bucket name is included in the hostname by
  default e.g `xxxx.s3.eu-west-3.amazonaws.com` so this should be enabled. For
  Scaleway Object Storage, the hostname is just the endpoint e.g
  `s3.fr-par.scw.cloud` so this should be disabled.
- **Use TLS**: Enables TLS when connecting to the S3 endpoint. Should be enabled
  whenever communicating over the internet, such as with AWS S3 or Scaleway
  Object Storage. For local endpoints like Garage on `localhost:3900` this is
  not needed.
- **TLS Insecure No Verify**: Disables TLS certificate verification. This should
  only ever be used for testing, enabling it in production means Plakar Control
  Plane will not verify the identity of the endpoint it is connecting to.

> [!WARNING]+ TLS Certificate Verification
>
> Enabling **TLS Insecure No Verify** disables TLS certificate verification,
> leaving the connection open to man-in-the-middle attacks. Only use this in
> controlled environments with self-signed certificates on trusted networks.
> Never use it with AWS S3, public cloud storage, or any production data.

## Store configuration

The following extra settings are available when configuring a store app.

- **Kloset Passphrase**: The passphrase Plakar Control Plane uses to encrypt the
  store. This passphrase is required to access the store and must be kept safe.
- **Storage Class**: The S3 storage class Plakar Control Plane uses when writing
  backup data to the bucket. `STANDARD` is the default and keeps data
  immediately accessible. `GLACIER` moves backup data into archival storage,
  which lowers storage cost for backups that are rarely accessed. See
  [Cold Storage on Amazon S3 Glacier](#cold-storage-on-amazon-s3-glacier) below.

## Cold Storage on Amazon S3 Glacier

Amazon S3 Glacier Flexible Retrieval is an archival storage class for data that
does not need to be accessed immediately, such as backups. Setting a store's
Storage Class to `GLACIER` moves its backup data into this archival tier,
trading immediate accessibility for lower storage cost.

Backup data, stored in the `packfiles` folder, is kept only in Glacier Flexible
Retrieval. Snapshot metadata, such as the store configuration and state files
under the `states` folder, is kept in Standard storage for browsing, alongside
an archived copy in Glacier. This is why a store using Glacier can still be
browsed: restore points and the directory structure of a snapshot remain
visible. The content of backup data itself is not readable until it has been
retrieved from archival storage, so previewing a file from the browse view is
not possible.

Plakar Control Plane does not currently trigger or manage Glacier retrievals. To
restore a snapshot or a file archived on Glacier, you must request a restore of
the `packfiles` folder from the AWS S3 console before retrying the operation in
Plakar Control Plane. AWS offers different retrieval speeds for this: expedited
retrievals complete in minutes at an extra cost, while bulk retrievals are free
but take between 5 and 12 hours. Plakar Control Plane can only read the data to
preview files or perform a restore once the retrieval has completed.

When using Glacier, also set the store's
[Storage Type](../../apps/stores#creating-a-store-app) to **Cold**. This does
not change how data is stored, but lets the policies engine account for the
archival nature of the store.

## Permissions

### AWS

Plakar Control Plane requires a set of IAM permissions to access your S3
bucket(s). These permissions should be attached to an IAM user or role that
Plakar will use to authenticate. See the documentation on
[Managing IAM Roles, Users, and Access Keys on AWS](../../../guides/aws/iam-users-roles-and-access-keys)
for instructions on how to set up the permissions and generate an access key and
secret access key.

| Permission                            | Description                                                              |
| ------------------------------------- | ------------------------------------------------------------------------ |
| `s3:ListBucket`                       | List objects in a bucket                                                 |
| `s3:GetObject`                        | Read object content                                                      |
| `s3:GetObjectVersion`                 | Read a specific version of an object                                     |
| `s3:GetObjectTagging`                 | Read object tags                                                         |
| `s3:GetObjectVersionTagging`          | Read tags on a specific object version                                   |
| `s3:GetBucketLocation`                | Know which region the bucket is in                                       |
| `s3:GetBucketVersioning`              | Know if versioning is enabled                                            |
| `s3:GetBucketObjectLockConfiguration` | Know if Object Lock is enabled when creating a store                     |
| `s3:ListBucketVersions`               | List the versions of the store configuration when Object Lock is enabled |
| `s3:PutObject`                        | Write backup data or restored objects                                    |
| `s3:PutObjectTagging`                 | Write tags on objects (metadata, retention)                              |
| `s3:DeleteObject`                     | Prune old backups or clean before restore                                |
| `s3:PutBucketVersioning`              | Restore versioning config to match original                              |

Bucket permissions apply to the bucket, and object permissions to the objects in
it, so the policy grants them in two statements:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "BucketAccess",
      "Effect": "Allow",
      "Action": [
        "s3:ListBucket",
        "s3:ListBucketVersions",
        "s3:GetBucketLocation",
        "s3:GetBucketObjectLockConfiguration",
        "s3:GetBucketVersioning",
        "s3:PutBucketVersioning"
      ],
      "Resource": "arn:aws:s3:::your-bucket"
    },
    {
      "Sid": "ObjectAccess",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:GetObjectVersion",
        "s3:GetObjectTagging",
        "s3:GetObjectVersionTagging",
        "s3:PutObject",
        "s3:PutObjectTagging",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::your-bucket/*"
    }
  ]
}
```

### Scaleway

Plakar Control Plane requires a set of IAM permissions on your Scaleway project
to access Object Storage. These permissions should be attached to an IAM
application that Plakar Control Plane will use to authenticate. See the
documentation on
[Managing IAM Policies and API Keys on Scaleway](../../../guides/scaleway/iam-and-api-keys)
for instructions on how to set up the permissions and generate an access key and
secret access key.

| Permission                   | Description                                                                       |
| ---------------------------- | --------------------------------------------------------------------------------- |
| `ObjectStorageBucketsRead`   | Read access to buckets and bucket configuration including lifecycle rules         |
| `ObjectStorageBucketsWrite`  | Access to create and edit buckets, bucket configuration including lifecycle rules |
| `ObjectStorageObjectsRead`   | Read access to objects, tags, metadata and storage class                          |
| `ObjectStorageObjectsWrite`  | Access to create and edit objects, tags, metadata and storage class               |
| `ObjectStorageObjectsDelete` | Access to delete objects                                                          |

