---
title: "The physics of data: who controls your center of gravity?"
slug: "the-physics-of-data"
date: 2026-12-07T10:00:00+0100
authors:
  - "jmangeard"
summary:
  "The slides from my Tech.Rocks Summit talk, with what I said around them: eight laws of data physics, three traps, and two things to do on Monday morning."
categories:
  - announcement
tags:
  - sovereignty
  - backup
  - tech-rocks
featured-scope:
  - header
---

First, thank you to the Tech.Rocks team for another great Summit. Ten editions in, it is still where French CTOs and engineering leaders come to talk shop.

![Julien Mangeard on the main stage of Tech.Rocks Summit 2026, Théâtre de Paris](00-techrocks-stage.jpg)

Several of you asked for the slides of my main stage talk, so here they are, with roughly what I said around them. We'll add the video when it is out.

The topic comes from my years as CPTO of Veepee, where make or buy, renegotiate or migrate decisions were a big part of the job. People call it sovereignty, I prefer [strategic autonomy](/solutions/strategic-autonomy/). Philippe Ensarguet's essay [*Operate, Change, Leave*](https://philippe.ensarguet.fr/publications.html), published with Tech.Rocks, covers the full picture. It is free, in English, and I wrote the preface. This talk is about one dependency only: data.

## Is your data really yours?

Everyone says "our data", me included. Then you ask: can we leave with it, at what cost, how long would it take, and has anyone ever tried? Usually you get a contract clause, then silence. So let's do a little physics.

## Law 0: data is matter

![Law 0, data is matter: one petabyte weighs from 5 mg as DNA to 30 to 65 kg on S3 with redundancy](01-loi0.png)

The cloud has a street address, a power bill and a landlord. At petabyte scale you count transfers in days, sometimes in trucks.

## Law 1: mass only grows, and value migrates into it

Nobody deletes anything, and value follows the data. In 2020, United Airlines raised 6.8 billion dollars by pledging MileagePlus, its loyalty program, which was valued at about twice the airline itself. The same shift shows up across the S&P 500:

![In 1975, intangible assets were 17% of the S&P 500's value. Today they are about 90% (Ocean Tomo)](02-boucher.png)

## Law 2: mass attracts

![Law 2, mass attracts: apps, compute, services and AI models fall toward your data](03-loi2.png)

Dave McCrory called it data gravity in 2010. Compute, apps and now AI models move toward the data, never the other way around.

## Law 3: every system orbits its largest mass

Teams, budgets and careers end up organized around the platform that holds the data. Vendors know it and invest in it.

## Law 4: inertia grows with mass

A terabyte moves in hours, a hundred terabytes in weeks, ten petabytes not at all. I often see teams keep everything with one provider "for cost reasons". Video production companies are the extreme case, and some have lost data that way.

## Law 5: leaving an orbit requires escape velocity

Egress fees, proprietary formats, premium APIs, throttled exports. You can budget the fees. The months it takes are the real problem, and an exit nobody has tested is not really an exit.

## Law 6: whoever holds the mass sets the local laws

![Law 6, whoever holds the mass sets the local laws: costs moved from CAPEX to OPEX, straight onto EBITDA](04-loi6.png)

[A renewal invoice multiplied by ten](/posts/2026-10-08/backing-up-vmware-with-plakar-oss/), a license change, a frozen account. These costs now sit in OPEX, so every increase hits EBITDA directly. The Data Act removes switching fees in 2027, but a free exit can still be a slow one.

## Law 7: the two-body problem

![Law 7, the two-body problem: a second copy you control moves the barycenter back toward you](05-loi7.png)

Add a second copy you control, and the balance moves back toward you. For that copy I have three rules:

- Your keys: [encrypted end to end](/posts/2025-02-28/audit-of-plakar-cryptography/).
- An open format: [readable without the provider](/posts/2025-04-29/kloset-the-immutable-data-store/).
- A restore you have actually tested.

## Three traps

- **Managed databases.** The engine is open source, but storage, replication and snapshots are not. Run one full export. For Postgres, [a portable dump you keep yourself](/posts/2026-07-17/portable-backups-for-managed-postgres-with-pgdump-and-plakar/) is a good start.
- **Culture.** A team can know how to leave and still not want to.
- **The disarmed buyer.** If you cannot leave, you negotiate on your knees. Walk into the renewal with the copy and a dated export test. That is your thermonuclear button: you will probably never press it, but everyone at the table knows it is there.

## Monday morning

1. List your three critical datasets. For each one: can we leave, at what cost, tested when?
2. Before the end of the quarter, make one copy with your keys in an open format, and run one real restore.

It works for a ten-person company too. [One backup outside the provider](/posts/2026-08-12/independent-backup-reasons/) and one restore a year, and you know your time to exit. Open source helps when access to the data is open too, which is why I was glad to see [OVHcloud Backup Center run on the open-source Plakar engine](/posts/2026-11-20/ovhcloud-backup-center-plakar/).

Your data is yours when you can leave with it.
