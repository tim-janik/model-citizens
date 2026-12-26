#!/bin/bash
# Make antiX (with runit) run the whole town: server.js, a network with DHCP on eth0 for the
# tinytown satellites, and the browser in full screen. The WLAN stays as it is.
# Usage: sudo bash server/aux/antix-server.sh ['pos=0&look=4&name=X220t&inch=12.5']
set -euo pipefail
die() { echo "antix-server.sh: $*" >&2; exit 1; }

query=${1:-pos=0&look=4} user=${SUDO_USER:-} net=10.40.40
town=$(realpath "$(dirname "$0")/../..")

[[ $EUID = 0 && -n $user && $user != root ]] || die "run this with sudo, as the user who shall show the town"
[[ -d /etc/service && -d /etc/sv ]] || die "this needs antiX with runit"
[[ -f $town/web/three.min.js && -f $town/tiny/tinytown-i386 ]] || die "the 3D library or tinytown-i386 is missing, run make first"

apt-get update
apt-get install -y nodejs chromium chromium-sandbox dnsmasq-base

# Both network managers of antiX have to leave eth0 alone, connman and dhcpcd
bash "$town/server/aux/antix-wlan.sh"
grep -qx 'denyinterfaces eth0' /etc/dhcpcd.conf || sed -i '1i denyinterfaces eth0' /etc/dhcpcd.conf

service() {
  mkdir -p "/etc/sv/$1"
  cat >"/etc/sv/$1/run"
  chmod 755 "/etc/sv/$1/run"
  ln -sfn "/etc/sv/$1" /etc/service/
}

service model-citizens <<RUN
#!/bin/bash
# Made by antix-server.sh
cd $(printf %q "$town") || exit
exec chpst -u $user node server.js >/var/log/model-citizens.log 2>&1
RUN

# No DNS and no route: the satellites only need the server
service model-citizens-eth0 <<RUN
#!/bin/bash
# Made by antix-server.sh
set -e
ip address replace $net.1/24 dev eth0
ip link set eth0 up
exec dnsmasq --keep-in-foreground --conf-file=/dev/null --port=0 --interface=eth0 --bind-dynamic \\
  --dhcp-authoritative --dhcp-range=$net.10,$net.250,12h --dhcp-option=option:router
RUN

bash "$town/server/aux/antix-kiosk.sh" "http://localhost:4040/?$query" chromium
echo "Reboot now, then plug the satellites into eth0. They reach the server at $net.1"
