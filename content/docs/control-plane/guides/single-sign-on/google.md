---
title: "Google OAuth"
date: "2026-12-04T00:00:00Z"
weight: 2
summary:
  "Create an OAuth client for Plakar Control Plane in Google Cloud, and add it
  as a single sign-on provider."
---

# Google OAuth

This guide creates an OAuth client for Plakar Control Plane in Google Cloud, so
members sign in with their Google account. See
[Single Sign-On](../../../access-control/sso) for how providers, public URLs and
email domains work.

## Requirements

- The [public URL](../../../access-control/sso#setting-the-public-url) of the
  root organization is set.
- A Google Cloud project, and permission to manage its OAuth clients.
- Permission to change the
  [Control Plane settings](../../../operations/control-plane-settings), as the
  [Superuser](../../../access-control/permissions/superuser) or a
  [Platform Admin](../../../access-control/permissions/platform-admin).

{{< steps >}}

{{< step >}}

## Choose the provider ID

Choose the id of the provider in PCP, such as `google`. You cannot change it
later. The redirect URI of the provider is built from it:

```
<public URL>/auth/sso/<id>/callback
```

For example, `https://pcp.example.com/auth/sso/google/callback`.

{{< /step >}}

{{< step >}}

## Configure the consent screen

In the [Google Cloud console](https://console.cloud.google.com), select the
project and open **APIs & Services -> OAuth consent screen**. If the project has
no consent screen yet, select **Get started**, enter an app name and a support
email, and choose the audience:

- **Internal**: only the accounts of your Google Workspace organization.
- **External**: the test users listed on the consent screen, then any Google
  account once the app is published.

Under **Contact Information**, enter the email addresses Google notifies about
changes to the project, then select **Create**.

Either way, Plakar Control Plane only accepts the email domains you assign to
the provider in the [last step](#turn-single-sign-on-on).

![](../images/google-oauth-overview.png)

{{< /step >}}

{{< step >}}

## Create the OAuth client

Open **Clients** and select **Create client**.

- **Application type**: **Web application**.
- **Name**: a name for the client, such as `Plakar Control Plane`. Users do not
  see it.
- **Authorized redirect URIs**: select **Add URI** and enter the redirect URI
  from the [first step](#choose-the-provider-id). If you have several
  organizations with their own
  [public URL](../../../access-control/sso#separate-addresses-for-organizations),
  add a redirect URI for each of them.

Leave **Authorized JavaScript origins** empty, and select **Create**. Google can
take from a few minutes to a few hours to apply the settings.

![](../images/google-oauth-client.png)

{{< /step >}}

{{< step >}}

## Copy the client ID and secret

Copy the **Client ID** and the **Client secret** from the dialog that opens, or
select **Download JSON**.

> [!WARNING]+ Client Secret
>
> Google shows the client secret only in this dialog. Once you close it, you
> cannot view or download the secret again.

{{< /step >}}

{{< step >}}

## Add the provider in PCP

Add a provider in the
[Control Plane settings](../../../operations/control-plane-settings#single-sign-on),
under **System**. Use the id chosen in the
[first step](#choose-the-provider-id), the client ID as the client id and the
client secret as the client secret. The issuer is `https://accounts.google.com`.
[Check the issuer](../../../access-control/sso#checking-the-issuer) before you
save.

{{< /step >}}

{{< step >}}

## Turn single sign-on on

[Turn single sign-on on](../../../access-control/sso#turning-single-sign-on-on)
and [assign email domains](../../../access-control/sso#assigning-email-domains)
to the provider. Members with an address in those domains then sign in with
Google.

{{< /step >}}

{{< /steps >}}
