---
title: "Okta OIDC"
date: "2026-12-04T00:00:00Z"
weight: 3
summary:
  "Create an OIDC app integration for Plakar Control Plane in Okta, and add it
  as a single sign-on provider."
---

# Okta OIDC

This guide creates an OIDC app integration for Plakar Control Plane in Okta, so
members sign in with their Okta account. See
[Single Sign-On](../../../access-control/sso) for how providers, public URLs and
email domains work.

## Requirements

- The [public URL](../../../access-control/sso#setting-the-public-url) of the
  root organization is set.
- An Okta admin account that can create app integrations.
- Permission to change the
  [Control Plane settings](../../../operations/control-plane-settings), as the
  [Superuser](../../../access-control/permissions/superuser) or a
  [Platform Admin](../../../access-control/permissions/platform-admin).

{{< steps >}}

{{< step >}}

## Choose the provider ID

Choose the id of the provider in PCP, such as `okta`. You cannot change it
later. The redirect URI of the provider is built from it:

```
<public URL>/auth/sso/<id>/callback
```

For example, `https://pcp.example.com/auth/sso/okta/callback`.

{{< /step >}}

{{< step >}}

## Create the app integration

In the Okta Admin Console, open **Applications and Resources -> Applications**
and select **Create App Integration**. On the **Classic experience** tab, choose
the sign-in method **OIDC - OpenID Connect** and the application type **Web
Application**, then select **Next**.

- **App integration name**: a name for the app, such as `Plakar Control Plane`.
- **Client definition**: **Use Okta-generated client ID**. The rest of the form
  appears once you choose it.
- **Sign-in redirect URIs**: the redirect URI from the
  [first step](#choose-the-provider-id). If you have several organizations with
  their own
  [public URL](../../../access-control/sso#separate-addresses-for-organizations),
  add a redirect URI for each of them.
- **Assignments**: who can sign in with the app. Allow everyone in your
  organization, or limit access to selected groups.

Leave **Proof of possession** unchecked, since PCP does not send DPoP headers.
Set the other settings according to the needs of your organization, then select
**Save**.

![](../images/okta-application.png)

{{< /step >}}

{{< step >}}

## Copy the client ID and secret

On the **General** tab of the app, copy the **Client ID** and the **Client
secret**.

{{< figure src="../images/okta-secrets.png" alt="" class="mx-auto max-w-120" >}}

{{< /step >}}

{{< step >}}

## Add the provider in PCP

Add a provider in the
[Control Plane settings](../../../operations/control-plane-settings#single-sign-on),
under **System**. Use the ID chosen in the
[first step](#choose-the-provider-id), the client ID as the client id and the
client secret as the client secret. The issuer is the URL of the Okta
organization, such as `https://example.okta.com`.
[Check the issuer](../../../access-control/sso#checking-the-issuer) before you
save.

{{< /step >}}

{{< step >}}

## Turn single sign-on on

[Turn single sign-on on](../../../access-control/sso#turning-single-sign-on-on)
and [assign email domains](../../../access-control/sso#assigning-email-domains)
to the provider. Members with an address in those domains then sign in with
Okta.

{{< /step >}}

{{< /steps >}}
