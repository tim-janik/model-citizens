#!/bin/bash
# Make antiX start tinytown on the first text console after boot. This turns the graphical desktop off.
# Usage: sudo bash antix-tinytown.sh SERVER [tinytown options, like: -p -3 -s 0 -n S10 -i 10.2]
set -euo pipefail
die() { echo "antix-tinytown.sh: $*" >&2; exit 1; }

server=${1:-} user=${SUDO_USER:-}
profile=/etc/profile.d/tinytown.sh

[[ $server =~ ^[[:alnum:]][[:alnum:].-]*$ ]] || die "need the server first, like: 192.168.1.10 -p -3 -s 0 -n S10 -i 10.2"
[[ $EUID = 0 && -n $user && $user != root ]] || die "run this with sudo, as the user who shall show the town"
start=$(getent passwd "$user" | cut -d: -f6)/tinytown-start
command -v wget >/dev/null || die "wget is missing, try: apt install wget"

# Log in on tty1 only. runit starts gettys from /etc/sv, sysvinit from /etc/inittab.
found=
for file in /etc/sv/getty-tty1/run /etc/inittab; do
  [[ -f $file ]] || continue
  sed -i -E "/^[^#]*(exec|respawn)/s/([ /]a?getty)( --autologin [^ ]+)?( .*tty1\b)/\1 --autologin $user\3/" $file
  ! grep -q -- "--autologin $user .*tty1" $file || found=1
done
[[ -n $found ]] || die "found no getty for tty1 in /etc/sv/getty-tty1/run or /etc/inittab"

# tinytown needs the framebuffer
usermod -aG video "$user"

install -T -o "$user" /dev/stdin "$start" <<START
#!/bin/bash
# Made by antix-tinytown.sh. The number after -p is the position.
bin=~/.cache/tinytown-i386
mkdir -p ~/.cache
while :; do
  until wget -nv -T 10 -t 1 -O \$bin http://$server:4040/tiny/tinytown-i386; do
    echo "NO LINK. The server $server isn't answering. Trying again..."
    sleep 3
  done
  chmod +x \$bin
  \$bin ${*@Q}
  sleep 2
done
START

cat >$profile <<PROFILE
# Made by antix-tinytown.sh
[ "\$(tty)" != /dev/tty1 ] || exec ~/tinytown-start
PROFILE

# The login managers of antiX only start if this names them
[[ ! -f /etc/X11/default-display-manager ]] || echo /bin/false >/etc/X11/default-display-manager
echo "After the next boot, $user shows the town of $server on tty1"
