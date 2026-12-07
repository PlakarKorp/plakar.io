---
title: "Microsoft Entra ID"
date: "2026-12-04T00:00:00Z"
weight: 1
summary:
  "Register Plakar Control Plane as an application in Microsoft Entra ID, and
  add it as a single sign-on provider."
---

# Microsoft Entra ID

This guide registers Plakar Control Plane as an application in Microsoft Entra
ID, so members sign in with their Microsoft work account. See
[Single Sign-On](../../../access-control/sso) for how providers, public URLs and
email domains work.

## Requirements

- The [public URL](../../../access-control/sso#setting-the-public-url) of the
  root organization is set.
- An Entra account with the **Cloud Application Administrator** role or higher.
- Permission to change the
  [Control Plane settings](../../../operations/control-plane-settings), as the
  [Superuser](../../../access-control/permissions/superuser) or a
  [Platform Admin](../../../access-control/permissions/platform-admin).

{{< steps >}}

{{< step >}}

## Choose the provider ID

Choose the id of the provider in PCP, such as `entra`. You cannot change it
later. The redirect URI of the provider is built from it:

```
<public URL>/auth/sso/<id>/callback
```

For example, `https://pcp.example.com/auth/sso/entra/callback`.

{{< /step >}}

{{< step >}}

## Register the application

In the [Microsoft Entra admin center](https://entra.microsoft.com), open **Entra
ID -> App registrations** and select **New registration**.

- **Name**: a name for the application, such as `Plakar Control Plane`.
- **Supported account types**: **Single tenant only**, for the accounts of your
  organization.
- **Redirect URI**: the platform **Web**, and the redirect URI from the
  [previous step](#choose-the-provider-id).

Select **Register**. If you have several organizations with their own
[public URL](../../../access-control/sso#separate-addresses-for-organizations),
you can add their redirect URIs later on the **Authentication** page of the
application.

![](../images/create-entra-application.png)

{{< /step >}}

{{< step >}}

## Copy the client and tenant IDs

On the **Overview** page of the application, copy the **Application (client)
ID** and the **Directory (tenant) ID**.

![](../images/entra-application-overview.png)

{{< /step >}}

{{< step >}}

## Create a client secret

Open **Certificates & secrets -> Client secrets** and select **New client
secret**. Enter a description and an expiry, then copy the **Value** column, not
the **Secret ID**. Entra ID shows the value only once.

> [!WARNING]+ Secret Expiry
>
> When the secret expires, sign-ins with Entra ID fail until you create a new
> secret and update the provider.

![](../images/entra-application-secret.png)

{{< /step >}}

{{< step >}}

## Add the email verification claim

By default, Entra ID does not report whether an email address is verified, and
PCP refuses every sign-in without it. Open **Token configuration**, select **Add
optional claim**, choose the token type **ID**, and add `xms_edov`.

![](../images/entra-application-token-config.png)

{{< /step >}}

{{< step >}}

## Add the provider in PCP

Add a provider in the
[Control Plane settings](../../../operations/control-plane-settings#single-sign-on),
under **System**. Use the id chosen in the
[first step](#choose-the-provider-id), the application (client) ID as the client
id and the secret value as the client secret. The issuer is
`https://login.microsoftonline.com/<tenant_id>/v2.0`, with the directory
(tenant) ID. PCP does not support the `common` endpoint.
[Check the issuer](../../../access-control/sso#checking-the-issuer) before you
save.

{{< /step >}}

{{< step >}}

## Turn single sign-on on

[Turn single sign-on on](../../../access-control/sso#turning-single-sign-on-on)
and [assign email domains](../../../access-control/sso#assigning-email-domains)
to the provider. Members with an address in those domains then sign in with
Entra ID.

{{< /step >}}

{{< /steps >}}
