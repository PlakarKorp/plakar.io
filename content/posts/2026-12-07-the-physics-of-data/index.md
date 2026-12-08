---
title: "The physics of data: who controls your center of gravity?"
slug: "the-physics-of-data"
date: 2026-12-07T10:00:00+0100
authors:
  - "victor"
summary:
  "The slides from Julien Mangeard's Tech.Rocks Summit talk, with a short
  summary of each: eight laws of data physics, three traps, and two things to do
  on Monday morning."
categories:
  - announcement
tags:
  - sovereignty
  - backup
  - tech-rocks
featured-scope:
  - header
---

First, thank you to the Tech.Rocks team for another great Summit. Ten editions
in, it still has great energy and is the right place to talk shop with French
CTOs and engineering leaders.

![Julien Mangeard on the main stage of Tech.Rocks Summit 2026, Théâtre de Paris](00-techrocks-stage.jpg)

On the main stage at the Théâtre de Paris, Plakar co-founder Julien Mangeard
gave a talk titled _The physics of data: who controls your center of gravity?_
Several attendees asked for the slides, so here they are, with a short summary
of each. The video will follow once it is out.

The topic comes from Julien's conversations with Plakar customers and users, and
from his years as CPTO of Veepee, where "make or buy" and "renegotiate or
migrate" decisions were a big part of the job. People call it sovereignty,
Julien prefers [strategic autonomy](/solutions/strategic-autonomy/). Philippe
Ensarguet's essay
[_Operate, Change, Leave_](https://philippe.ensarguet.fr/publications.html),
published with Tech.Rocks, covers the full picture and puts open source at its
heart. Julien wrote the foreword, and the essay is a free download.

{{< figure src="operate-change-leave.jpg" alt="Cover of Operate, Change, Leave, an essay by Philippe Ensarguet on open source at the heart of technological resilience, next to a portrait of Philippe Ensarguet" href="https://philippe.ensarguet.fr/publications.html" >}}

The talk was about one dependency only: data. Here is a quick summary.

## Is your data really yours?

Every company says "our data". Then come the simple questions. Can you leave
with it? At what cost? How long would it take? Has anyone ever tried? Usually
the first answer is a contract clause, and the other three are an awkward
silence.

You query your data every day. Seeing it is not owning it. To explain why,
Julien turns to physics.

## Law 0: data is matter

![Law 0, data is matter: one petabyte weighs from 5 mg as DNA to 30 to 65 kg on S3 with redundancy](01-loi0.png)

Every byte sits on physical media in a building someone cools and powers, so
dematerialization is a billing illusion: the cloud has a street address, a power
bill and a landlord.

## Law 1: mass only grows, and value migrates into it

![Law 1, mass only grows and value migrates into it: in 2020 United pledged MileagePlus, valued at $21.9B against about $10B for the airline, and raised $6.8B](02-loi1.png)

Companies almost never delete anything, and value follows the data: in 2020,
United Airlines borrowed 6.8 billion dollars against MileagePlus, a loyalty
program valued at twice the airline.

And it is not just one company. In 1975, 83% of the S&P 500's value was in
assets you could touch. Today it is barely 10% (Ocean Tomo). Value has been
moving into intangibles for fifty years, and data is the fastest-growing one.

## Law 2: mass attracts

![Law 2, mass attracts: apps, compute, services and AI models fall toward your data](03-loi2.png)

Apps, compute, services and AI models all fall toward the data, and the bigger
the mass, the stronger the pull: Dave McCrory called it data gravity in 2010.

## Law 3: every system orbits its largest mass

![Law 3, every system orbits its largest mass: teams, budgets, architecture, AI models and skills orbit the data](04-loi3.png)

Teams, budgets, architecture and even careers settle into orbit around the
platform that holds the data, until your org chart mirrors your stack.

## Law 4: inertia grows with mass

![Law 4, inertia grows with mass: 1 TB moves in hours, 100 TB in weeks, 10 PB does not move](05-loi4.png)

A terabyte moves in hours, a hundred terabytes in weeks and ten petabytes not at
all, so every day you wait makes the move more expensive.

## Law 5: leaving an orbit requires escape velocity

![Law 5, leaving an orbit requires escape velocity: egress fees, premium APIs and throttled exports make leaving a provider slow](06-loi5.png)

Egress fees, proprietary formats and throttled exports can turn leaving into
months of work, and an exit nobody has tested does not exist.

## Law 6: whoever holds the mass sets the local laws

![Law 6, whoever holds the mass sets the local laws: costs moved from CAPEX to OPEX, straight onto EBITDA](07-loi6.png)

Whoever holds your data can
[multiply the renewal invoice by ten](/posts/2026-10-08/backing-up-vmware-with-plakar-oss/),
change the license or freeze your account, and every increase lands straight on
EBITDA: you have access, not ownership.

## Law 7: the two-body problem

![Law 7, the two-body problem: a second copy you control moves the barycenter back toward you](08-loi7.png)

A second copy you control moves the center of gravity back to you, so staying
becomes a choice and leaving a decision, provided that copy has:

- Your keys:
  [encrypted end to end](/posts/2025-02-28/audit-of-plakar-cryptography/).
- An open format:
  [readable without the provider](/posts/2025-04-29/kloset-the-immutable-data-store/).
- A restore you have actually tested.

## Three traps that keep you locked in

- **Managed databases.** The engine is open source, but storage, replication and
  snapshots are not. Run one full export. For Postgres,
  [a portable dump you keep yourself](/posts/2026-07-17/portable-backups-for-managed-postgres-with-pgdump-and-plakar/)
  is a good start.
- **Culture.** A team can know how to leave and still not want to.
- **The disarmed buyer.** If you cannot leave, you negotiate on your knees. Walk
  into the renewal with the copy and a dated export test. Julien calls it the
  thermonuclear button: you will probably never press it, but everyone at the
  table knows it is there.

## Two things to do on Monday morning

1. List your three critical datasets. For each one: can you leave, at what cost,
   tested when?
2. Before the end of the quarter, make one copy with your keys in an open
   format, and run one real restore.

Plakar is the open source tool built for that second copy.
[Download it](/download/), back up one critical dataset, and restore it.

To run it across your company, try the
[Plakar Control Plane](/solutions/control-plane/): its
[free plan](/docs/control-plane/intro/billing/#free-plan) covers up to 500 GB.
