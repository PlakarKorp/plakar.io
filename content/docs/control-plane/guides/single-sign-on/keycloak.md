---
title: "Keycloak"
date: "2026-12-07T00:00:00Z"
weight: 4
summary:
  "Create an OpenID Connect client for Plakar Control Plane in a Keycloak realm,
  and add it as a single sign-on provider."
---

# Keycloak

This guide creates an OpenID Connect client for Plakar Control Plane in a
Keycloak realm, so members sign in with their Keycloak account. See
[Single Sign-On](../../../access-control/sso) for how providers, public URLs and
email domains work.

## Requirements

- The [public URL](../../../access-control/sso#setting-the-public-url) of the
  root organization is set.
- A Keycloak account that can manage the clients of the realm.
- Permission to change the
  [Control Plane settings](../../../operations/control-plane-settings), as the
  [Superuser](../../../access-control/permissions/superuser) or a
  [Platform Admin](../../../access-control/permissions/platform-admin).

{{< steps >}}

{{< step >}}

## Choose the provider ID

Choose the ID of the provider in PCP, such as `keycloak`. You cannot change it
later. The redirect URI of the provider is built from it:

```
<public URL>/auth/sso/<id>/callback
```

For example, `https://pcp.example.com/auth/sso/keycloak/callback`.

{{< /step >}}

{{< step >}}

## Create the client

In the Keycloak admin console, select the realm, open **Clients** and select
**Create client**. The form has three pages.

- **General settings**: the client type **OpenID Connect**, and a **Client ID**
  such as `plakar-control-plane`.
- **Capability config**: turn **Client authentication** on, and keep **Standard
  flow** checked. Leave **Require DPoP bound tokens** off, since PCP does not
  send DPoP headers. PCP sends PKCE, so **Require PKCE** can be on.
- **Login settings**: add the redirect URI from the
  [first step](#choose-the-provider-id) to **Valid redirect URIs**. If you have
  several organizations with their own
  [public URL](../../../access-control/sso#separate-addresses-for-organizations),
  add a redirect URI for each of them.

Set the other settings according to the needs of your organization, then select
**Save**.

![](../images/keycloak-client.png)

{{< /step >}}

{{< step >}}

## Copy the client secret

On the **Credentials** tab of the client, copy the **Client Secret**.

![](../images/keycloak-secrets.png)

{{< /step >}}

{{< step >}}

## Verify email addresses

PCP refuses the sign-in of a Keycloak user whose email address is not marked as
verified. Turn on **Email verified** for each user under **Users**, or have
Keycloak verify addresses through **Verify email** in the **Login** tab of the
realm settings.

{{< /step >}}

{{< step >}}

## Add the provider in PCP

Add a provider in the
[Control Plane settings](../../../operations/control-plane-settings#single-sign-on),
under **System**. Use the ID chosen in the
[first step](#choose-the-provider-id), the client ID of the Keycloak client as
the client ID and the client secret as the client secret. The issuer is the URL
of the realm, such as `https://keycloak.example.com/realms/example`.
[Check the issuer](../../../access-control/sso#checking-the-issuer) before you
save.

{{< /step >}}

{{< step >}}

## Turn single sign-on on

[Turn single sign-on on](../../../access-control/sso#turning-single-sign-on-on)
and [assign email domains](../../../access-control/sso#assigning-email-domains)
to the provider. Members with an address in those domains then sign in with
Keycloak.

{{< /step >}}

{{< /steps >}}
