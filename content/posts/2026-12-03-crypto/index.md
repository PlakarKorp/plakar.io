---
title: "Recent advances in cryptanalysis: what it means for Plakar"
date: 2026-12-03
authors:
  - "gilles"
summary:
  "As a company building technology designed to protect data for years, decades and, in some cases, a century or more, we take these developments very seriously. With this article, we want to share our understanding of the current situation, explain what it means for Plakar and its users, and outline what we are doing about it."
categories:
  - community
tags:
  - cryptography
  - plakar
featured-scope:
  - header
draft: true
---

Over the past few days, several announcements from AI research laboratories, government agencies and major technology companies have raised concerns about the future of modern cryptography.

As a company building technology designed to protect data for years, decades and, in some cases, a century or more (yes, that's the retention requirement of some customers), we take these developments very seriously.

With this article, we want to share our understanding of the current situation, explain what it means for Plakar and its users, and outline what we are doing about it.

## What happened?

In the second half of November, rumours started circulating about potentially major breakthroughs in cryptanalysis achieved by frontier AI laboratories. While very little concrete information was available, several prominent researchers hinted at significant discoveries that had yet to be made public.

On November 29, the emergence of the [Cryptography Incident Review Group (CIRG)](https://cirg.org/), an independent group bringing together 21 prominent cryptographers to coordinate the disclosure of cryptanalytic advances and help the industry prepare its response, gave considerably more weight to these rumours.

![alt text](featured.jpeg)

The group's website indicated that a statement was forthcoming, without providing any details about its nature. In the absence of information, speculation quickly escalated, with claims ranging from breakthroughs in integer factorization to RSA-2048 having been broken and the security of cryptocurrencies being compromised.

On November 30, Anthropic published several research papers demonstrating significant AI-assisted advances in the cryptanalysis of mathematical problems underlying post-quantum cryptography.
This put an end to the RSA speculations but made everyone realize that it has become a credible scenario.

**While theoretically important, these discoveries do not currently translate into practical attacks against deployed cryptographic systems.**

Two days later, the NSA called for [an accelerated transition to post-quantum cryptography](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/), following additional discoveries privately disclosed to the US government by AI research laboratories.

![alt text](nsa-1.png)

Immediately followed by another NSA and CISA [joint statement](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/) stating that recent advances in frontier AI models pose NO immediate widespread threat to cryptography.

![alt text](nsa-cisa.png)

So, nothing to worry about after all?

Not quite.

This announcement was followed by a joint statement from Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI and Oracle supporting an accelerated migration to post-quantum standards.

![alt text](joint.png)

The precise nature of these additional discoveries has not been made public. Several members of the cryptographic community have expressed concerns about widely deployed elliptic curves, particularly those underlying algorithms such as Ed25519 and X25519.

On X, when asked whether RSA-2048 had been broken, Cloudflare's CEO Matthew Prince responded: "There are things worse than that", doing little to put an end to the speculation.

![alt text](cloudflare.png)


At the time of writing, no practical attack against widely deployed elliptic-curve cryptography has been publicly demonstrated.
This is reassuring but the absence of an immediate threat should not be confused with the absence of a long-term risk.

What has changed, however, is our understanding of how quickly cryptographic assumptions may be challenged.
Quantum computing is no longer the only reason to accelerate this transition,
the uncertainty should be enough.


## What does this mean for Plakar?

It is important to distinguish between the cryptography used to protect your backups and the cryptography used in the surrounding ecosystem.

Plakar's repository protection relies on [audited](/posts/2025-02-28/audit-of-plakar-cryptography/) symmetric cryptographic primitives:

- **AES-256-GCM-SIV** for authenticated encryption.
- **AES-256-KW** for key wrapping.
- **Keyed BLAKE3** for content authentication and addressing.
- **Argon2id** for password-based key derivation.

The confidentiality of an encrypted Plakar repository **does not rely on the mathematical problems underlying RSA, elliptic-curve or lattice-based cryptography**.

Unlike conventional asymmetric cryptography, symmetric cryptography is not fundamentally threatened by known quantum algorithms. While quantum computing can theoretically reduce its security margins, algorithms such as AES-256 are considered resistant to known quantum attacks: NIST considers all three AES key sizes (128, 192, 256) suitable for continued use and uses AES-256,
which Plakar implements,
as its reference for the [highest post-quantum security category](https://csrc.nist.gov/Projects/Post-Quantum-Cryptography/faqs).

**Based on the information available today, none of the recently reported breakthroughs directly affects the cryptographic primitives used to protect your backups.**

This does not mean that Plakar is unaffected by these developments.
While the underlying store encryption remains secure,
like virtually every modern software solution, we rely on asymmetric cryptography in several areas of our ecosystem, including TLS communications, software and integration signing, licensing and authentication.

These are the areas where we are currently focusing our efforts.
Our objective is to strengthen the security of the entire Plakar ecosystem without **unnecessarily** disrupting existing deployments or requiring users to re-encrypt their backups because being paranoid and cautious is a thing but it should not lead to stupid decisions that affects every users out of generalized hysteria over rumors.


## What are we doing about it?

We are currently reviewing our use of asymmetric cryptography across the Plakar ecosystem and evaluating how to accelerate our transition towards safer alternatives.

Our efforts focus on four areas:

- A new cryptographic audit by an independent external cryptographer.
- The adoption of post-quantum TLS.
- The evaluation of post-quantum alternatives for software and integration signing.
- The migration of licensing, machine identities and authentication mechanisms.

### Cryptographic audit

Back in October, before the recent developments, we had already contacted an independent cryptographer to conduct a new audit of our cryptographic architecture.

We believe that cryptographic choices should be continuously reassessed, even when there is no indication that they are flawed. The current context reinforces this approach and illustrates how rapidly the field can evolve in the age of AI.

The purpose of this audit is not simply to establish whether our cryptography is still secure today (it is),
but to reassess whether the choices we made in the past remain the best ones for protecting data over the coming decades.

The [audit results](/posts/2025-02-28/audit-of-plakar-cryptography/) will be published on this blog, as we did with our previous audit.

We have a few cryptography-related R&D topics in our roadmap for 2027,
they will also be reviewed by the cryptographer in view of the recent publications as they are directly related to PQC.
We will also publish design docs as the features are disclosed with the rationale behind decisions.


### TLS communications

Regarding TLS certificate authentication, we are following Let's Encrypt's roadmap.

In June,
Let's Encrypt [announced its plans to introduce Merkle Tree Certificates](https://letsencrypt.org/2026/06/03/pq-certs),
initially in its staging environment towards the end of 2026,
followed by a production rollout throughout 2027.

In an update published today,
Let's Encrypt [announced that it is now targeting early February 2027 for general availability](https://letsencrypt.org/2026/12/03/crypto-algorithms).
We intend to adopt these certificates as soon as they allow it.

Regarding TLS key exchanges,
Plakar already benefits from native Go support for hybrid post-quantum key establishment through X25519MLKEM768, enabled by default.


### Software and integration signing

For software and integration signing, we currently rely on [a port of OpenBSD's signify tool](https://github.com/PlakarKorp/go-signify), which uses Ed25519 signatures.

Given the growing concerns surrounding the security of Ed25519,
we intend to migrate to an alternate signature scheme as a precautionary measure.

Signify was designed with provisions for introducing new signature algorithms. With several OpenBSD developers involved in or around the Plakar project, we intend to discuss how we could contribute upstream support for an alternative algorithm.

While we could introduce a new algorithm directly into our own port, there is currently no publicly demonstrated practical attack against Ed25519 that would warrant an emergency migration. We would therefore prefer to use this opportunity to contribute upstream and benefit the wider community rather than maintain a divergence of our own.

Should the situation evolve and require more immediate action, we retain the ability to introduce an alternative independently.


### Licensing, machine identities and authentication

Migrating our licensing, machine identities and authentication mechanisms is relatively straightforward from an engineering perspective.

The challenge is not how to switch algorithms, but which algorithms to switch to, particularly given the uncertainty surrounding the recent undisclosed discoveries.

We intend to prepare implementations based on what we currently consider the most viable alternatives, allowing us to react quickly should circumstances require it. Unless developments warrant earlier action, we will wait for the recommendations of our upcoming audit before making our final choices.

Our objective is to anticipate potential weaknesses and prepare migration paths before they become necessary, without introducing new risks through rushed engineering decisions.



## A few words about cryptographic agility

Cryptography is not something that can be solved once and forgotten.
I'm young enough to remember when RSA-1024, 3DES and MD5 were considered secure, go-to choices.                             

When building a backup solution, we cannot assume that the cryptographic primitives we select today will remain secure throughout the lifetime of the data they protect.

This is why cryptographic agility, also known as "pluggable crypto" internally, has been a design consideration in Plakar from the beginning. Being able to swap algorithms and parameters is just as important as making sound choices in the first place. We must be able to reconsider these choices in the future without turning a cryptographic migration into a six-month refactoring project.

When we conducted our first cryptographic audit, the auditor concluded that our implementation was sound and could be released as it was, but that we could go the extra mile to provide even stronger cryptographic protection to our users.

Our pluggable crypto approach made this a no-brainer: we implemented all the recommendations in just two days. Had we tightly coupled our implementation to specific cryptographic algorithms, we would have had to either delay our release or ship a less robust implementation and defer the improvements by several weeks.

The recent developments are a reminder of why this approach matters and why we should continue to apply it throughout the Plakar ecosystem.

Cryptographic agility is not about anticipating which algorithms will eventually be broken. It is about accepting that some of our choices may need to be reconsidered and making sure we are in a position to act when that happens.
We cannot predict the future of cryptography, but we can design our software so that it does not require us to.



## What should Plakar users do?

At this stage,
we have identified no reason for users to worry about their existing stores or keys as a consequence of these disclosures.

As always,
we recommend keeping Plakar and its surrounding infrastructure up to date,
as should always be the case when it comes to backup and security related components.

We're going to release Plakar v1.2.0 soon,
and that would be a perfect occasion to update if you're lagging behind :-)

We will continue monitoring developments in the cryptographic community and communicate any changes to our assessment, as well as any actions that may become necessary.



## Further reading

- [Post-quantum cryptography is still safe, Cloudflare](https://blog.cloudflare.com/pq-is-still-safe/)
- [What to Make of the NSA Advisory, Filippo Valsorda](https://words.filippo.io/nsa-advisory/)
- [Joint statement on the transition to post-quantum cryptography](https://www.anthropic.com/news/joint-statement-post-quantum-cryptography)