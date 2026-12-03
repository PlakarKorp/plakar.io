---
title: "Setting Up a virt-v2v Edge"
date: "2026-12-02T00:00:00Z"
weight: 1
summary:
  "Prepare an Ubuntu VM on vSphere as an edge that converts VMware virtual
  machines with virt-v2v."
---

# Setting Up a virt-v2v Edge

The [vmware+v2v](../../../resources/compute/vmware#2-vmwarev2v-protocol),
[vmware+openstack](../../../resources/compute/vmware#3-vmwareopenstack-protocol)
and
[vmware+scaleway](../../../resources/compute/vmware#4-vmwarescaleway-protocol)
protocols restore a VMware virtual machine by converting it with `virt-v2v`. The
conversion runs on the edge that executes the restore, so that edge needs
`virt-v2v` and KVM.

This guide sets up an Ubuntu 26.04 virtual machine on vSphere as such an edge,
running as a systemd user service.

## Requirements

- An Ubuntu 26.04 virtual machine on vSphere, with a user that has `sudo`
  access. This guide uses `ubuntu`.
- Hardware virtualization exposed to the virtual machine, so KVM can run inside
  it. Enable **CPU -> Hardware virtualization -> Expose hardware-assisted
  virtualization to the guest OS**, either while creating the virtual machine or
  later in **Edit Settings** with the virtual machine powered off.
- The enrollment key of an [edge pool](../../../edges/enrollment#edge-pools).
  Plakar Control Plane may pick any edge of the pool for a restore, so every
  edge in it needs this setup. A pool dedicated to conversions keeps them apart
  from other edges.

Run every command as `ubuntu`, in a session opened by logging in as that user,
for example over SSH. `systemctl --user` does not reach the user's services from
a root shell, `sudo -i` or `su`.

{{< steps >}}

{{< step >}}

## Check hardware virtualization

```sh
grep -Ec '(vmx|svm)' /proc/cpuinfo
```

The command returns a value greater than zero when the CPU exposes hardware
virtualization.

{{< /step >}}

{{< step >}}

## Install KVM

```sh
sudo apt-get update
sudo apt-get install -y qemu-system-x86 cpu-checker
sudo usermod -aG kvm "$USER"
```

Log out and back in so the `kvm` group applies, then check that KVM is usable:

```sh
kvm-ok
```

The command reports `KVM acceleration can be used` when the edge can run
`virt-v2v`.

{{< /step >}}

{{< step >}}

## Install `virt-v2v`

```sh
sudo apt-get install -y virt-v2v libguestfs-tools
```

`virt-v2v` boots a small appliance with the host kernel, which Ubuntu installs
readable by root only. Make the kernel images readable, now and after every
kernel update:

```sh
sudo chmod 0644 /boot/vmlinuz-*

sudo tee /etc/kernel/postinst.d/99-fix-vmlinuz-perms >/dev/null <<'EOF'
#!/bin/sh
chmod 0644 /boot/vmlinuz-* 2>/dev/null || true
EOF
sudo chmod 0755 /etc/kernel/postinst.d/99-fix-vmlinuz-perms
```

{{< /step >}}

{{< step >}}

## Build the edge

plakar-edge requires Go 1.26.10 or later, which the Ubuntu archive may not
provide yet. Install it from the `golang-backports` PPA, then build a release of
the edge:

```sh
sudo add-apt-repository -y ppa:longsleep/golang-backports
sudo apt-get update
sudo apt-get install -y git golang-go make

git clone https://github.com/PlakarKorp/plakar-edge.git ~/plakar-edge
git -C ~/plakar-edge checkout tags/<version>
make -C ~/plakar-edge
```

Replace `<version>` with the latest tag from the
[plakar-edge releases](https://github.com/PlakarKorp/plakar-edge/releases), such
as `v1.1.8`.

{{< /step >}}

{{< step >}}

## Configure the edge

The service reads its settings from `~/edge-state/plakar-edge.env`. Create it,
then replace the two values with your Control Plane URL and the enrollment key
of the pool:

```sh
mkdir -p ~/edge-state

cat >~/edge-state/plakar-edge.env <<'EOF'
EDGE_CONTROL_PLANE=https://pcp.example.com
PLAKAR_EDGE_POOL_ENROLL_KEY=<pool-enrollment-key>
EOF

chmod 0600 ~/edge-state/plakar-edge.env
```

The enrollment key is only used on the first start. The edge then keeps its
identity in its state directory.

{{< /step >}}

{{< step >}}

## Create the service

The unit is a template: the instance number after `@` names the edge and its
state directory, so `vmw-edge@1` runs the edge `vmw-edge-1` with its state in
`~/edge-state/1`.

```sh
mkdir -p ~/.config/systemd/user

cat >~/.config/systemd/user/vmw-edge@.service <<'EOF'
[Unit]
Description=Plakar Edge %i
After=network-online.target
Wants=network-online.target

[Service]
EnvironmentFile=%h/edge-state/plakar-edge.env
ExecStart=%h/plakar-edge/plakar-edge \
  -control-plane ${EDGE_CONTROL_PLANE} \
  -name vmw-edge-%i \
  -state-dir %h/edge-state/%i
Restart=on-failure
RestartSec=5
WorkingDirectory=%h

[Install]
WantedBy=default.target
EOF
```

Let the service start at boot without an open session, then start the edge:

```sh
sudo loginctl enable-linger "$USER"
systemctl --user daemon-reload
systemctl --user enable --now vmw-edge@1.service
```

{{< /step >}}

{{< step >}}

## Check the edge

```sh
systemctl --user status vmw-edge@1.service
journalctl --user -u vmw-edge@1.service -f
```

The log shows `enrolled as edge <id>`, then `edge <id> online, polling <url>`,
and `vmw-edge-1` appears in the edge pool in PCP. A service that keeps
restarting with `-control-plane is required` has no `EDGE_CONTROL_PLANE` in its
configuration file.

{{< /step >}}

{{< /steps >}}

## Restoring with the edge

Create the destination app of the restore with the `vmware+v2v`,
`vmware+openstack` or `vmware+scaleway` protocol, and set **V2v Workdir** to a
directory on the edge with room for the converted disks. The restore runs on an
edge of the pool when one of its resources is assigned to that pool. See
[Running Tasks](../../../edges/running-tasks).
