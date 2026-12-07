---
title: "Notion"
date: "2026-03-20T00:00:00Z"
weight: 39
summary: "Back up and restore your Notion workspace with Plakar."
aliases:
  - /docs/v1.1.0/integrations/notion/
---

# Notion

The Notion integration backs up and restores a Notion workspace through the
Notion API: pages, databases and their data sources, rows, blocks, files hosted
by Notion, comments and views.

The integration includes two connectors:

| Connector type            | Description                                     |
| ------------------------- | ----------------------------------------------- |
| **Source connector**      | Back up a Notion workspace into a Kloset store. |
| **Destination connector** | Restore a backup under a page of a workspace.   |

**Requirements**

- An internal connection in the workspace, with the capabilities described in
  [Notion setup](#notion-setup), and its token.
- The pages and databases to back up shared with the connection.
- For restores, a page shared with the connection to restore under.

## Installation

The Notion package can be installed using pre-built binaries or compiled from
source.

{{< tabs >}}

{{< tab label="Pre-built package" >}}

Pre-compiled packages are available for common platforms and provide the
simplest installation method.

> [!NOTE]+ Logging In
>
> Pre-built packages require Plakar authentication. See
> [Logging in to Plakar](../../guides/logging-in-to-plakar) for details.

Install the Notion package:

```bash
$ plakar pkg add notion
```

Verify installation:

```bash
$ plakar pkg show
```

{{< /tab >}}

{{< tab label="Building from source" >}}

Source builds are useful when pre-built packages are unavailable or when
customization is required.

**Prerequisites:**

- Go toolchain compatible with your **Plakar** version

Build the package:

```bash
$ plakar pkg build notion
```

A package archive will be created in the current directory (e.g.,
`notion_v1.1.1_darwin_arm64.ptar`).

Install the package:

```bash
$ plakar pkg add -allow-unsigned ./notion_v1.1.1_darwin_arm64.ptar
```

Verify installation:

```bash
$ plakar pkg show
```

{{< /tab >}}

{{< /tabs >}}

To list, upgrade, or remove the package, see
[managing packages guide](../../guides/managing-packages/).

## Notion setup

Plakar reaches a workspace through an internal connection created in that
workspace. The connection's capabilities set what Plakar can read and write, and
Plakar sees only the pages and databases shared with it.

### Create a connection

Open [Developer connections](https://app.notion.com/developers/connections) in
Notion's developer tools and create a connection. Set **Development workspace**
to the workspace to back up, and **Authentication method** to **API token**. The
workspace cannot be changed later.

{{< figure src="../images/create-notion-connection.png" alt="Creating an internal connection" class="mx-auto max-w-100" >}}

### Set the capabilities

On the **Configuration** tab of the connection, enable the capabilities Plakar
uses:

- **Read content**: backups.
- **Update content** and **Insert content**: restores.
- **Read comments**: backing up comments.
- **Insert comments**: restoring comments.
- **Read user information without email addresses**: backing up the member list
  and people properties.

Then copy the **API token** from the **Integration token** section. It starts
with `ntn_`, and provide it using the `token` option of the integration or the
`NOTION_TOKEN` environment variable.

![Setting the connection capabilities](../images/notion-capabilities.png)

### Share pages with the connection

On the **Content access** tab of the connection, click **Edit access** and
select the pages and databases to back up. Child pages and databases inherit the
access, so selecting the top-level pages covers everything below them.

{{< figure src="../images/notion-content-access.png" alt="Sharing pages with the connection" class="mx-auto max-w-120" >}}

## Configuration

The source connector reads the workspace through the Notion API and stores each
page as Markdown, next to the objects the API returns. The destination connector
recreates the content of a snapshot under a page of the workspace.

#### Backup flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR

subgraph Source["Notion"]
  FS["Pages, databases,<br/>files, comments, views"]
end

Plakar["Plakar<br/>Notion source connector"]

Store["Kloset Store"]

FS --> Plakar --> Store
{{< /mermaid >}}
<!-- prettier-ignore-end -->

#### Restore flow

<!-- prettier-ignore-start -->
{{< mermaid >}}
flowchart LR

Store["Kloset Store"]

Plakar["Plakar<br/>Notion destination connector"]

subgraph Destination["Notion"]
  FS["Copy under<br/>the target page"]
end

Store --> Plakar --> FS
{{< /mermaid >}}
<!-- prettier-ignore-end -->

### Shared configuration

The following options apply to both source and destination connectors.

| Option     | Required | Description                                                                                                                                                                                                       |
| ---------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `location` | Yes      | `notion://` backs up everything shared with the connection, and `notion://<id>` a single page or database and what is below it. For a destination, `notion://<page id>` is the page the backup is restored under. |
| `token`    | No       | The connection token. Defaults to the `NOTION_TOKEN` environment variable, which keeps it out of the command line and of Plakar's configuration.                                                                  |
| `views`    | No       | Back up or recreate the views of each database. Defaults to `true`.                                                                                                                                               |
| `rate`     | No       | Requests per second sent to Notion. Defaults to `3`. Business and Enterprise workspaces allow `10`.                                                                                                               |

### Source configuration

The following extra options are available to the source connector.

| Option     | Required | Description                                                                                                                                                        |
| ---------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `comments` | No       | Which comments to back up: `blocks` (every discussion, one request per block, the default), `pages` (page-level discussions only, one request per page) or `none`. |
| `users`    | No       | Back up the member list. Defaults to `true`.                                                                                                                       |

### Destination configuration

The following extra options are available to the destination connector.

| Option     | Required | Description                                |
| ---------- | -------- | ------------------------------------------ |
| `comments` | No       | Recreate the comments. Defaults to `true`. |

To find a page ID, copy the link of the page in Notion. The ID is the long
alphanumeric string at the end of the URL, after the last dash.

### Example

Back up the workspace to a Kloset store named `mystore`:

```bash
$ export NOTION_TOKEN=ntn_...
$ plakar source add mynotion notion://
$ plakar at @mystore backup @mynotion
```

Restore a snapshot, or a single page of it, under an existing page:

```bash
$ plakar destination add mynotion-restore notion://<page id>
$ plakar at @mystore restore -to @mynotion-restore <snapshot_id>
$ plakar at @mystore restore -to @mynotion-restore "<snapshot_id>:/pages/Engineering <id>"
```

## How a restore works

Notion assigns new IDs to everything it creates, so a restore builds a copy of
the backup under the target page and leaves the originals untouched. Pages,
databases, rows, blocks, files, comments and views are recreated in their
original order. Parents, relations, mentions, links and synced blocks point at
the copies. Restoring twice gives two copies, and restoring a subtree places it
under the target page.

Restored comments are written by the connection, with the original author as
display name. Notion adds its default view to every database it creates.

## Snapshot layout

A snapshot holds one directory per page and database, named after its title and
ID, so a renamed page moves in the snapshot but keeps its ID.

```txt
/workspace.json            the connection's bot user and workspace
/users.json                the members
/pages/<Title id>/         a top-level page
    about.json             the page object
    assets/<file id>/      the files Notion hosts for the page
    blocks.json            the block tree
    comments.json          the open comments
    content.md             the page as Markdown, files linked to assets/
    databases/<Title id>/  child databases
    pages/<Title id>/      child pages
/databases/<Title id>/     a top-level database
    about.json
    assets/
    sources/<Title id>/    its data sources
        about.json         the schema
        rows/<Title id>/   its rows, laid out like pages
    views.json
```

## Limitations and scope

- The connection backs up only what is shared with it. Pages in the trash are
  not backed up.
- Notion lets an internal connection create pages only under an existing page,
  so a restore needs a target page.
- A child database, and a page inside a toggle or a column, are restored at the
  end of their page.
- Blocks the API cannot create, such as templates and meeting notes, are left
  out with a warning. Link previews become bookmarks. A synced block whose
  original is out of reach becomes a plain copy.
- The API does not expose resolved comments.
- Views are recreated as closely as the API allows. A view it refuses comes back
  with its name and type only.
- File uploads follow the workspace plan: 5 MiB per file on free workspaces, 5
  GiB otherwise.
