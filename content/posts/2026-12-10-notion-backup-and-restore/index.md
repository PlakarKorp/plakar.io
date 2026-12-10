---
title: "Back up Notion from your terminal, restore it with one command"
seo_title: "Notion backup and restore with Plakar, from your terminal"
summary:
  "Version 1.1 of the Plakar Notion integration backs up pages, databases,
  files, comments and views, and restores them as a copy inside Notion. Rebuilt
  on the new integration SDK."
slug: "notion-backup-and-restore"
date: "2026-12-10T00:00:00+14:00"
authors:
  - "victor"
tags:
  - integration
  - notion
  - backup
  - restore
category: "technology"
featured-scope:
  - header
---

In July 2025 Gilles published
["Back up Notion? Yes, you can."](/posts/2025-07-17/back-up-notion-yes-you-can./)
with the first Notion backup integration for Plakar. As mentioned back then,
backing up Notion is painful: clunky exports, API weirdness, and lots of manual
overhead. As a result, most companies and people don't back up their Notion
workspace.

## Why Notion needs a backup of its own

Notion does
[back up your workspace](https://www.notion.com/help/back-up-your-data), every
few minutes, on its own servers. You cannot download those backups. What you can
do is export: Settings, "Export all workspace content", wait for the email,
download the ZIP before the link expires after 7 days, then store it somewhere
safe. There's no way to schedule it, so someone has to remember to do it every
time.

And each export is the whole workspace. Export once a week for a month and you
end up with four ZIP files that are almost identical. With a proper backup, you
set the schedule once and forget about it. You get a history of snapshots to go
back to, stored on your own disk or bucket.

## Why we rewrote the Notion integration

We rewrote the Notion integration because of two major changes since that first
version.

Notion's API got a major upgrade. Databases now have data sources, views are
reachable through the API, and one request returns a whole page as Markdown.
Following that with patches would have cost more than starting again.

Our own integration layer moved too. We merged the older SDKs our integrations
were built on into a single
[integration SDK](https://github.com/PlakarKorp/integration-sdk), and Notion was
due for the move. Every Plakar integration is a standalone binary that talks to
Plakar over gRPC. With the new SDK, integrations no longer depend on Kloset, the
APIs are more consistent, and cancellation is done properly.

![How Plakar backs up and restores Notion](notion-architecture.png)

## What you get

- Pages, databases, rows, blocks, files, comments and views in every snapshot.
- Each page is also stored as Markdown, in a `content.md` you can read without
  Notion and without restoring anything.
- The comments of every block. Gilles again, in a commit message: _"Discussions
  live on blocks, so the page-level default missed most of them."_
- A restore that rebuilds everything as a copy under a page you choose. The
  originals are never touched.
- Deduplicated snapshots. Plakar stores each chunk once, so a weekly backup only
  writes what changed since the last one. A workspace full of copied templates
  and meeting notes is mostly duplicated already.
- Rate limiting that follows Notion's request limits.

## How to back up and restore Notion

```sh
$ plakar login
$ plakar pkg add notion
$ export NOTION_TOKEN=ntn_...
$ plakar source add mynotion notion://
$ plakar at @mystore backup @mynotion
$ plakar destination add mynotion-restore notion://<page id>
$ plakar at @mystore restore -to @mynotion-restore <snapshot>
```

The [documentation](/docs/community/main/integrations/notion/) covers the
connection setup. Two limits come from the Notion API: resolved comments are not
exposed, and pages in the trash are skipped.

Try it on your workspace and share your feedback on
[Discord](https://discord.gg/uuegtnF2Q5) or in the repository's
[issues](https://github.com/PlakarKorp/integrations/issues).
