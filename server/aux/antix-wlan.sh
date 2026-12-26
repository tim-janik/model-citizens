#!/bin/bash
# Keep the WLAN as the main connection of antiX (with runit), while eth0 only leads to the town.
# Usage: sudo bash antix-wlan.sh
set -euo pipefail
die() { echo "antix-wlan.sh: $*" >&2; exit 1; }
service=/etc/sv/model-citizens-wlan

[[ $EUID = 0 ]] || die "run this with sudo"
[[ -d /etc/service && -d /etc/sv/connman && -d /etc/sv/dhcpcd ]] || die "this needs antiX with runit, connman and dhcpcd"

# connman would make eth0 the main connection, without a way to the internet. dhcpcd still gets its address.
line='OPTS="${OPTS:-} -I eth0"'
grep -qxF "$line" /etc/default/connman 2>/dev/null || echo "$line" >>/etc/default/connman

mkdir -p $service
cat >$service/run <<'RUN'
#!/bin/bash
# Made by antix-wlan.sh. If the WLAN fails once at boot, connman doesn't try again.
while sleep 30; do
  for id in /var/lib/connman/wifi_*; do
    grep -q 1 /sys/class/net/*/wireless/../carrier || timeout 60 connmanctl connect "${id##*/}"
  done
done >/dev/null 2>&1
RUN
chmod 755 $service/run
ln -sfn $service /etc/service/
echo "After the next boot, eth0 only leads to the town, and a lost WLAN is tried again every 30 seconds"
