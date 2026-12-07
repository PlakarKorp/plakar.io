---
title: "The physics of data: who controls your center of gravity?"
slug: "the-physics-of-data"
date: 2026-12-07T10:00:00+0100
authors:
  - "jmangeard"
summary:
  "You query your data every day, but seeing it is not owning it. The talk I gave on the Tech.Rocks Summit main stage, written up: eight laws of data physics, three traps, and two things to do on Monday morning."
categories:
  - announcement
tags:
  - sovereignty
  - backup
  - tech-rocks
featured-scope:
  - header
---

First, a big thank you to the Tech.Rocks team for organizing yet another fantastic event. Ten editions in, the Summit is still the place where French CTOs and engineering leaders come to talk shop.

![Julien Mangeard on the main stage of Tech.Rocks Summit 2026, Théâtre de Paris](00-techrocks-stage.jpg)

I gave a talk on the main stage at the Théâtre de Paris, and several of you asked for the slides. Slides without the voice-over are not worth much, so here is the voice-over in written form. We'll make sure to include the video once available.

As you may know, I spent a good part of my career as CPTO of a large European e-commerce group called Veepee where make or buy, renegotiate or migrate questions were a key part of my role. That experience helped strengthen my convictions on the topic of sovereignty or what I prefer to call [strategic autonomy](/solutions/strategic-autonomy/).

Strategic autonomy covers every dependency a company has: vendors, software, skills. For the broader picture, read Philippe Ensarguet's essay [*Operate, Change, Leave*](https://philippe.ensarguet.fr/publications.html), published with Tech.Rocks as editorial partner. It is free, in English, and I had the pleasure of writing its preface. This talk is about the heaviest dependency of all: data.

## Is your data really yours?

Every company I know says "our data". I used to say it too. Then you ask the simple questions. Can we leave with it? At what cost? How long would it take? Has anyone ever tried? Usually the first answer is a contract clause, and the other three are an awkward silence.

You query your data every day. Seeing it is not owning it. To explain why, I like to do a little physics.

## Law 0: data is matter

We talk about the cloud as if bytes were weightless. They are not. A byte is electrons in RAM, NAND cells, magnetic platters, tape, in real buildings that someone cools, powers and rents.

I love this one. One petabyte weighs about 5 milligrams as synthetic DNA, 125 grams on microSD cards, 5 kilograms on LTO tapes, 21 kilograms on bare hard drives, and 30 to 65 kilograms once it is stored durably on S3, with redundancy, across three buildings that are not yours. The lighter the medium, the slower or the more expensive it is to read.

Dematerialization is a billing illusion. The cloud has a street address, a power bill and a landlord. And at petabyte scale, you measure bandwidth in days. Sometimes in trucks.

![Law 0, data is matter: one petabyte weighs from 5 mg as DNA to 30 to 65 kg on S3 with redundancy](01-loi0.png)

## Law 1: mass only grows, and value migrates into it

Every transaction, every log, every file adds mass, and honestly, almost nobody deletes anything. Code, infrastructure and tools are machinery. Machinery can be replaced. Data cannot.

The example I use is United Airlines. In 2020 they pledged MileagePlus, which is basically a member and purchase database, and raised 6.8 billion dollars against it. The program was valued at 21.9 billion, roughly twice the airline. The most valuable asset was not the planes. The bankers lent against the data.

And it is not one company. In 1975, intangible assets were 17% of the S&P 500's value. Today they are around 90% (Ocean Tomo). This is not a tech trend. Value has been moving into intangibles for fifty years, and data is the fastest-growing one.

![In 1975, intangible assets were 17% of the S&P 500's value. Today they are about 90% (Ocean Tomo)](02-boucher.png)

## Law 2: mass attracts

Mass does not just sit there: it pulls. Dave McCrory called it "data gravity" back in 2010. Compute needs low latency and high throughput, so it moves toward the data, never the other way around. Apps, services, and now AI models all fall toward the mass, and the bigger it gets, the stronger the pull.

We like to think we choose our tools. In practice, they fall toward our data.

![Law 2, mass attracts: apps, compute, services and AI models fall toward your data](03-loi2.png)

## Law 3: every system orbits its largest mass

Then the people follow. Teams, budgets, architecture, even careers settle into orbit around the mass. Your org chart ends up mirroring your stack. Engineers build their value on the platform that holds the data, its certifications, its community, its free trainings, and believe me, vendors cultivate that attachment very deliberately.

At that point, "where is our data?" and "where is our company?" are the same question.

So far, nothing serious. Now let's look at what this physics does to you when nobody steers it.

## Law 4: inertia grows with mass

A terabyte moves in hours. A hundred terabytes, in weeks. Ten petabytes do not move. I see it with customers all the time: the 3-2-1 rule becomes impractical on heavy media, so teams keep everything with one provider "for cost reasons". Video production companies are the extreme case, and some of them have lost production data that way.

Standing still is not a decision. It is an accumulation, and every day you wait makes the move more expensive.

## Law 5: leaving an orbit requires escape velocity

The bigger the mass you are leaving, the more energy it takes to break free. With providers you pay it three ways. The toll: egress fees, proprietary formats, integrations, skills. The tax: APIs and MCP servers sold as a premium, and often no bulk export at all. The sentence: export APIs throttled so that leaving takes months.

A cost, you can budget. A duration, you suffer. And an exit you have never tested does not exist.

## Law 6: whoever holds the mass sets the local laws

When you cannot leave, someone else writes the rules. [The renewal invoice multiplied by ten](/posts/2026-10-08/backing-up-vmware-with-plakar-oss/), overnight. A blog post that changes the license, and your architecture is non-compliant the next morning. An account frozen over a billing dispute or an injunction that was not even aimed at you.

Here is the part I always tell CTOs to bring to their CFO. Twenty years ago, those costs were servers and licenses, sitting on the balance sheet and amortized. Today they are subscriptions and cloud bills, so every increase lands straight on EBITDA, the number your company is valued on. You have access, not ownership.

And you are living it right now. The Data Act removes switching fees in 2027, which is good news, but it fixes the price of leaving, not the speed: the free exit is the throttled one. RAM and storage prices are going up with AI demand. Watts are becoming a criterion for where data lives.

![Law 6, whoever holds the mass sets the local laws: costs moved from CAPEX to OPEX, straight onto EBITDA](04-loi6.png)

## Law 7: the two-body problem

So what do you do? You do not negotiate with gravity. You engineer around it.

With a single copy, the barycenter sits inside your provider, and his laws apply. Add a second mass, a copy you control, and the barycenter moves back toward you. Staying becomes a choice. Leaving becomes a decision. For that copy, I have three criteria, and no exceptions:

- Your keys. [Encrypted end to end](/posts/2025-02-28/audit-of-plakar-cryptography/), the provider can neither read it nor hold it back.
- An open format. [You can read it without him](/posts/2025-04-29/kloset-the-immutable-data-store/).
- A tested restore. A copy you have never restored is a hypothesis, not a copy.

![Law 7, the two-body problem: a second copy you control moves the barycenter back toward you](05-loi7.png)

## The strongest pull is the one you do not feel

Engineering around gravity sounds simple on a slide. In practice, the pull hides where you feel safe. Three traps everyone in the room recognized.

**Managed databases.** The engine is open source, so you feel safe. But storage, replication and snapshots are not, and the exits are throttled. Put the exit in the contract, and run one full-scale export. For Postgres, [a portable dump you keep yourself](/posts/2026-07-17/portable-backups-for-managed-postgres-with-pgdump-and-plakar/) is a good start.

**The culture trap.** A team can know exactly how to leave and still not want to. Value skills that transfer, and ask someone outside the team whether the exit is real.

**The disarmed buyer.** If you cannot leave, you negotiate on your knees, and your provider knows it. Walk into the renewal with the copy, a dated export test and a costing. That is your thermonuclear button: you will probably never press it, but everyone at the table knows it is there. A credible start of an exit does more for the price than any procurement technique.

That is why I do not see the copy as insurance. It turns "we cannot leave" into "we can leave, so let's talk". An open-format copy also feeds your models on whatever compute you choose. And an alternative running in production, even partially, is an exit test that never stops. Mastering your mass means choosing your orbits.

## Monday morning: two actions, no more

1. **Your three critical datasets.** For each one: can we leave? At what cost? Tested when?
2. **One copy, one real restore.** Before the end of the quarter: your keys, an open format, and one restore actually executed.

[One backup outside the provider](/posts/2026-08-12/independent-backup-reasons/), one restore a year, and you know your time to exit. This works for a ten-person company too. You pay for reversibility a little every month, instead of discovering its price the day the license changes.

Open source helps here, with one condition: an open engine and unthrottled access to the data. An open engine behind a throttled exit is just a nicer trap. That is also why I was so happy to see [OVHcloud Backup Center run on the open-source Plakar engine](/posts/2026-11-20/ovhcloud-backup-center-plakar/): the copy stays readable wherever it lives.

Ownership of your data is not decreed in a contract. It is built as mass. Build yours.
