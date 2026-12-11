---
title: "Storing backups in an OCI registry"
summary:
  "After a podcast discussion, we implemented an OCI registry storage backend.
  This article discusses the concept and showcases our proof of concept. Updated
  in December 2026: the integration is now stable."
slug: "storing-backups-in-an-oci-registry"
date: 2026-02-07T20:00:00+0100
authors:
  - "gilles"
tags:
  - integration
  - storage
  - oci
category: "technology"
---

**TL;DR:**

> After a podcast suggestion, we built an **OCI registry storage backend for
> Plakar**... and it took ~30 minutes. OCI registries (the tech behind Docker
> Hub) are content-addressed, immutable artifact stores, which map surprisingly
> well to Plakar’s packfile model. Update, December 2026: it is now stable in
> Plakar Community (`plakar pkg add oci`), with registry authentication.
> [See what changed](#ten-months-later-the-half-hour-hack-is-stable).

Three weeks ago, Julien and I were invited by
[Bret Fisher](https://www.youtube.com/@BretFisher) on his podcast,
[Cloud Native DevOps and Docker Talk](https://www.youtube.com/playlist?list=PLX0bTycx8m-UhIXY2c4-7AXaEokaTdn6S).

{{< youtubeLite id="Qpt4HYorNsQ" >}}

The discussion was very interesting and, after the show, Bret casually mentioned
that we should really add an OCI registry storage integration.

Up to that point, my knowledge of OCI registries came mostly from conversations
with SREs, I had never worked with them directly. But since I had claimed during
the show that writing a storage integration was _easy_, it felt like the perfect
opportunity to put code where my mouth is.

The next day, after wrapping my work, I jumped on the task. Half an hour later,
I announced on our Discord that the OCI registry integration was already
working.

![](oci-registry-discord.png)

This is not a flex, and it’s not because I’m particularly fast or good.

It happened that quickly because extending Plakar is genuinely simple. We
designed the storage layer so that adding a new backend is trivial. I honestly
believe we’ve lowered the bar enough that a first-year computer science student
could implement a new Plakar storage backend as a weekend project.

That’s exactly the kind of extensibility we were aiming for: not just
_possible_, but _boringly easy_.

## First of all, what is an OCI Registry?

An **OCI registry** is a standardized service for storing, versioning, and
distributing binary artifacts. While best known for container images, it is not
limited to them.

OCI stands for **Open Container Initiative**, an open governance body that
defines vendor-neutral standards for containers. One of these standards, the
**OCI Distribution Specification**, defines how clients and registries
communicate over HTTP to push, pull, and manage artifacts.

In short, an **OCI registry** is a content-addressable, HTTP-based artifact
store with strong guarantees around immutability and integrity.

### From container images to general artifacts

OCI registries were originally designed for **container images** (for example,
Docker Hub), but the underlying model is generic.

An OCI artifact consists of:

- one or more **blobs** (binary data)
- a **manifest** describing those blobs
- optionally an **index** to group variants
- identifiers based on **cryptographic digests**, not filenames

Because of this, OCI registries are now used to distribute much more than
containers, including Helm charts, WASM modules, VM images, CLI tools, plugins,
policies, signatures, and other software artifacts.

### Content-addressed and immutable by design

All content in an OCI registry is addressed by its hash (typically SHA-256).
This provides:

- **Integrity**: pulled content is exactly what was pushed
- **Deduplication**: identical blobs are stored once
- **Immutability**: any change results in a new digest
- **Efficient caching**: blobs can be safely cached and reused

Tags such as `latest` or `v1.2.3` are merely mutable references. The true
identity of an artifact is its digest.

### Why OCI registries in our context ?

OCI registries have become a **universal distribution layer** because they are
standardized, widely deployed, secure, and efficient at scale. They are also
deeply integrated into modern CI/CD ecosystems.

If you need a reliable way to publish, version, and retrieve large or immutable
artifacts, an OCI registry is often the simplest and most robust solution, and
you don’t need to be shipping containers to benefit from it.

## How does it tie to Plakar ?

In many aspects, the kloset storage layer is very similar to an OCI registry and
the primitives map fairly well one to another.

During backups, Plakar will generate packfiles that are MAC-indexed in kloset
and will locate the data through that MAC. The storage layer can store these
packfiles in the OCI registry and map the MAC to the blob through a manifest.
With this plumbing in place, calls are mapped 1:1 with the registry with
manifests being used to locate the blob by MAC.

### Installing the OCI registry integration

The integration is open source, in
[PlakarKorp/integrations](https://github.com/PlakarKorp/integrations/tree/main/oci),
and stable since v1.1.0. [Download Plakar](https://plakar.io/download/), then
install the pre-built package, which needs a free Plakar account:

```sh
$ plakar login
$ plakar pkg add oci
```

Or build it yourself with `plakar pkg build oci`, then install the `.ptar` it
produces with `plakar pkg add -allow-unsigned`.

That's it, you're good to go !

### Launching a registry container

The easiest way to test is to simply start a docker container for the OCI
registry. Plakar removes its locks, and maintenance removes unused packfiles, so
the registry must allow deletes.

This can be done with this simple command, which will run the container and bind
the registry to port 5000 on localhost:

```sh
$ docker run -d --name oci-registry \
  -p 5000:5000 \
  -e REGISTRY_STORAGE_DELETE_ENABLED=true \
  -v $(pwd)/registry-data:/var/lib/registry \
  registry:2
b61a4bc5df40307b6301d30f692cd276db64acd8448258ba49f2a4c6c760cb8c
```

### Using Plakar with the registry container

To avoid having to type the passphrase over and over in this article, I just
start by setting the `PLAKAR_PASSPHRASE` environment variable to a key that I
generated with `openssl rand -hex 32`:

```sh
$ export PLAKAR_PASSPHRASE=6292d531ecede679b5e4afbbe9ce994a78c9c7986c742e97232f2730b8bfb5df
```

Once this is done, I can declare the store, with `insecure=true` because this
local registry serves plain HTTP, and create it:

```sh
$ plakar store add helloworld oci://localhost:5000/helloworld insecure=true
$ plakar at "@helloworld" create
```

Then backup my current directory:

```sh
$ plakar -silent at "@helloworld" backup
```

The snapshot is now in store and can be inspected as usual:

```sh
$ plakar at "@helloworld" ls
2026-01-16T22:22:25Z   d61ae1c6   216 MiB        1s /Users/gilles/Wip/github.com/PlakarKorp/plakar
```

Including its content:

```sh
$ plakar at "@helloworld" cat d61:LICENSE
Copyright (c) 2021 Gilles Chehade <gilles@poolp.org>

Permission to use, copy, modify, and distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```

Everything is browsable as with any other storage through our UI:

```sh
$ plakar at "@helloworld" ui
```

![](oci-registry.png)

## Ten months later: the half-hour hack is stable

_Update, December 17, 2026._

The proof of concept above had no authentication and was not meant for
production. In November, we moved the connector to our integration SDK and
finished the job. Quentin closed the security issues, ran QA and tagged v1.1.0
stable on December 3. It ships in Plakar Community (OSS), next to the
[S3](https://plakar.io/integrations/s3/),
[SFTP](https://plakar.io/integrations/sftp/),
[MinIO](https://plakar.io/integrations/minio/),
[Azure Blob Storage](https://plakar.io/integrations/azblob/) and
[Google Cloud Storage](https://plakar.io/integrations/gcs/) stores.

What changed since February:

- It authenticates, with a username and password (or an access token), a static
  bearer token, or the registry's token service.
- Credentials only go to the registry host and its token service. Downloads
  follow redirects to a CDN or object store without them, and uploads stay on
  the registry host unless you allow otherwise.
- Every object of the store (configuration, packfiles, states, locks) is its own
  tagged manifest with one layer, so deleting one never takes another with it.
  Tag listings follow pagination.
- Stores are encrypted by default (AES-256-GCM-SIV). Plakar chunks, deduplicates
  and encrypts before anything leaves your machine, so the registry holds data
  it cannot read.

![Plakar chunks, deduplicates and encrypts data on your machine, then pushes each object of the store to an OCI registry over HTTPS as a tagged manifest with one layer. A restore fetches the manifest, then reads the layer with range requests.](oci-architecture.png)

One requirement: the registry must allow deletes. A deleted manifest keeps its
blob until the registry's garbage collection runs.

CI tests every change against the reference `registry` image. Running Harbor,
zot or ECR? Tell us how it goes on [Discord](https://discord.gg/uuegtnF2Q5). The
[integration page](https://plakar.io/integrations/oci/) has the short version,
the [OCI docs](https://plakar.io/docs/community/main/integrations/oci/) have
every option, and the
[Kloset post](https://plakar.io/posts/2025-04-29/kloset-the-immutable-data-store/)
explains the storage layer that made a half-hour prototype possible.

## Conclusion

This integration was not originally planned; it emerged from a casual
discussion.

Even without prior knowledge of OCI registries, it took roughly half an hour to
implement, which is a good demonstration of how easy it is to extend Plakar to
new use cases.

Let us know what you think, and don’t hesitate to suggest new ideas!
