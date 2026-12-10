---
title: "Using an OVHcloud Instance as a Dedicated Backup Server"
date: "2026-03-19T00:00:00Z"
weight: 1
summary:
  "Automate backups of OVHcloud servers to Object Storage using a dedicated
  Public Cloud instance."
aliases:
  - /docs/v1.1.0/guides/ovhcloud/ovhcloud-as-a-dedicated-backup-server/
---

# Using an OVHcloud Instance as a Dedicated Backup Server

This guide configures an OVHcloud Public Cloud instance to automatically back up
your servers to Object Storage. The setup uses Plakar to create encrypted,
deduplicated snapshots on a scheduled interval with web UI monitoring.

## Architecture

- **Backup instance**: Runs Plakar and schedules backups
- **Source servers**: OVHcloud servers to back up
- **OVHcloud Object Storage**: Stores encrypted backups

<!-- prettier-ignore-start -->
{{< mermaid >}}

flowchart TB
subgraph Sources["Source Servers"]
  Server1["Web Server 1"]
  Server2["Web Server 2"]
  ServerN["Server N"]
end

BackupInstance["Backup instance<br/>Plakar + Scheduler"]

subgraph Storage["OVHcloud Object Storage"]
  Kloset["Kloset Store<br/>Encrypted & Deduplicated<br/>Backup"]
end

Server1 -->|SSH/SFTP| BackupInstance
Server2 -->|SSH/SFTP| BackupInstance
ServerN -->|SSH/SFTP| BackupInstance
BackupInstance -->|Store Snapshots| Kloset

{{< /mermaid >}}
<!-- prettier-ignore-end -->

## Prerequisites

- OVHcloud account with billing configured
- SSH access to source servers
- Basic familiarity with Plakar commands

{{< steps >}}

{{< step >}}

## Create Object Storage

{{< steps >}}

{{< step >}}

### Create storage user

1. Log in to OVHcloud Control Panel
2. Navigate to **Public Cloud** -> **Storage** -> **Object Storage**
3. Open the **Users** tab
4. Click **Create User**
5. Enter description and click **Create**
6. Download and store credentials securely

![Create a user in OVHcloud Object Storage](../images/object-storage-user.png)

{{< /step >}}

{{< step >}}

### Create storage container

1. Navigate to **Public Cloud** -> **Storage** -> **Object Storage**
2. Click **Create an object container**
3. Configure:
   - Name: `plakar-backups`
   - Container API: S3-compatible API
   - User: Select the user created above
   - Choose the other settings, such as deployment mode and region, according to
     the needs of your organization
4. Click **Create**

![Create a new object storage](../images/object-storage.png)

Reference:
[OVHcloud S3 Object Storage documentation](https://help.ovhcloud.com/csm/fr-documentation-public-cloud-storage-object-storage-s3?id=kb_browse_cat&kb_id=574a8325551974502d4c6e78b7421938&kb_category=8eaef5882c21fe144a4e082b79ed2fb9&spa=1)

{{< /step >}}

{{< /steps >}}

{{< /step >}}

{{< step >}}

## Create Backup Instance

### Create the instance

1. Go to **Public Cloud** → **Compute** → **Instances**
2. Click **Create instance**
3. Select configuration:
   - Model: Choose the size your backups need
   - Region: Any
   - Image: Any Linux distribution. This guide uses Ubuntu
   - SSH key: Add your public SSH key
4. Create the instance

![Create a new instance](../images/compute-instances.png)

### Initial connection

Connect with the SSH key added at creation:

```bash
ssh ubuntu@your-instance-ip
```

Reference:
[OVHcloud Public Cloud instance guide](https://help.ovhcloud.com/csm/en-public-cloud-compute-getting-started?id=kb_article_view&sysparm_article=KB0051009)

{{< /step >}}

{{< step >}}

## Install Plakar

On the backup instance, install Plakar by following the
[Plakar Installation Guide](../../../../../docs/community/main/quickstart/installation/).

{{< /step >}}

{{< step >}}

## Configure Object Storage

### Install S3 integration

```bash
$ plakar pkg add s3
```

### Add storage connector

```bash
$ plakar store add ovhcloud-s3-backups \
  location=s3://<S3_ENDPOINT>/<BUCKET_NAME> \
  access_key=<YOUR_ACCESS_KEY_ID> \
  secret_access_key=<YOUR_SECRET_ACCESS_KEY> \
  use_tls=true \
  passphrase='<YOUR_SECURE_PASSPHRASE>'
```

Replace:

- `<S3_ENDPOINT>`: e.g., `s3.eu-west-par.io.cloud.ovh.net`
- `<BUCKET_NAME>`: e.g., `plakar-backups`
- `<YOUR_ACCESS_KEY_ID>` and `<YOUR_SECRET_ACCESS_KEY>`: From Step 1
- `<YOUR_SECURE_PASSPHRASE>`: Strong passphrase for encryption

> [!NOTE]+
>
> Passphrase Configuring the passphrase in the store enables automated backups
> without prompts.

### Initialize Kloset Store

```bash
$ plakar at "@ovhcloud-s3-backups" create
```

{{< /step >}}

{{< step >}}

## Configure SSH Access

### Install SFTP integration

```bash
$ plakar pkg add sftp
```

### Generate SSH keys

```bash
$ ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519_plakar -C "plakar@backup"
```

Press Enter for no passphrase.

### Copy keys to source servers

```bash
$ ssh-copy-id -i ~/.ssh/id_ed25519_plakar.pub user@source-server-1
$ ssh-copy-id -i ~/.ssh/id_ed25519_plakar.pub user@source-server-2
```

Test access:

```bash
$ ssh -i ~/.ssh/id_ed25519_plakar user@source-server-1 'echo "Success"'
```

### Create SSH aliases

```bash
$ cat >> ~/.ssh/config << 'EOF'
Host source-1
  HostName source-server-1.example.com
  User backupuser
  Port 22
  IdentityFile ~/.ssh/id_ed25519_plakar

Host source-2
  HostName source-server-2.example.com
  User backupuser
  Port 22
  IdentityFile ~/.ssh/id_ed25519_plakar
EOF
```

Test:

```bash
$ ssh source-1 'echo "Alias works"'
```

{{< /step >}}

{{< step >}}

## Configure Backup Sources

Add source connectors for each server:

```bash
$ plakar source add web-server-1 sftp://source-1/var/www
$ plakar source add web-server-2 sftp://source-2/var/www
```

Verify:

```bash
$ plakar source show
```

{{< /step >}}

{{< step >}}

## Test Backup

Run a manual backup to verify configuration:

```bash
# Single source
$ plakar at "@ovhcloud-s3-backups" backup "@web-server-1"

# Multiple sources
$ plakar at "@ovhcloud-s3-backups" backup "@web-server-1" "@web-server-2"
```

List snapshots:

```bash
$ plakar at "@ovhcloud-s3-backups" ls
```

{{< /step >}}

{{< step >}}

## Schedule Automatic Backups

Plakar has no built-in scheduler. Use a systemd timer to run `plakar backup`
every day.

### Create backup service

```bash
$ cat << 'EOF' | sudo tee /etc/systemd/system/plakar-backup.service > /dev/null
[Unit]
Description=Plakar backup of web servers
Wants=network-online.target
After=network-online.target

[Service]
Type=oneshot
User=ubuntu
WorkingDirectory=/home/ubuntu
ExecStart=/usr/bin/plakar at "@ovhcloud-s3-backups" backup -check "@web-server-1"
ExecStart=/usr/bin/plakar at "@ovhcloud-s3-backups" backup -check "@web-server-2"
EOF
```

Each `ExecStart` line creates one snapshot per source server. `-check` verifies
the snapshot right after it is written. The store passphrase comes from the
store configuration, so no prompt is needed.

> [!NOTE]+
>
> Use the absolute path to the `plakar` binary. Run `command -v plakar` to find
> it and adjust `/usr/bin/plakar` if needed.

### Create backup timer

```bash
$ cat << 'EOF' | sudo tee /etc/systemd/system/plakar-backup.timer > /dev/null
[Unit]
Description=Run the Plakar backup daily

[Timer]
OnCalendar=daily
Persistent=true

[Install]
WantedBy=timers.target
EOF
```

`Persistent=true` runs a missed backup as soon as the instance is back up. See
[Scheduling Backups](../../setup-scheduler-daily-backups/) for cron and other
scheduling options.

{{< /step >}}

{{< step >}}

## Configure Systemd Services

### Enable the backup timer

```bash
$ sudo systemctl daemon-reload
$ sudo systemctl enable --now plakar-backup.timer
```

Check the next run and trigger a first backup:

```bash
$ systemctl list-timers plakar-backup.timer
$ sudo systemctl start plakar-backup.service
```

{{< /step >}}

{{< step >}}

## Access Web UI

### Option 1: Custom token (recommended)

Update the UI service with a custom token:

```bash
$ cat << 'EOF' | sudo tee /etc/systemd/system/plakar-ui.service > /dev/null
[Unit]
Description=Plakar Web UI
After=network.target

[Service]
Type=simple
Environment="PLAKAR_UI_TOKEN=your-secure-token-here"
ExecStart=/usr/bin/plakar at "@ovhcloud-s3-backups" ui -listen :8080
Restart=always
User=ubuntu
WorkingDirectory=/home/ubuntu

[Install]
WantedBy=multi-user.target
EOF
```

Reload and restart:

```bash
$ sudo systemctl daemon-reload
$ sudo systemctl restart plakar-ui
```

Access: `http://your-instance-ip:8080?plakar_token=your-secure-token-here`

### Option 2: Auto-generated token

Retrieve the token from logs:

```bash
$ sudo journalctl -u plakar-ui -n 100 --no-pager | grep -i token
```

Look for:

```bash
launching webUI at http://:8080?plakar_token=d9fccdbd-77a3-41a0-8657-24d77a6d00ac
```

Access: `http://your-instance-ip:8080` with the token from the URL.

> [!WARNING]+
>
> Security Configure firewall to restrict port 8080 access or use a reverse
> proxy with SSL.

{{< /step >}}

{{< /steps >}}

## Troubleshooting

**Authentication errors**

- Verify SSH keys and user permissions on source servers

**Can't connect to Object Storage**

- Check S3 credentials and endpoint URL
- Verify passphrase: `plakar store show ovhcloud-s3-backups`

**Permission denied**

- Ensure SSH user has read access to backup directories

**Services won't start**

- Check status: `systemctl status plakar-backup.timer`
- View logs: `journalctl -u plakar-backup` or `journalctl -u plakar-ui`

**Alternative UI access**

- Install Plakar locally and configure the same store with OVHcloud S3
  credentials to access backups without connecting to the instance
