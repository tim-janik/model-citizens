#!/bin/bash
# Make antiX start Model Citizens in a full screen browser after boot. This replaces the desktop session.
# Usage: sudo bash antix-kiosk.sh 'http://SERVER:4040/?pos=-1&look=2&name=X61&inch=12.1' [BROWSER]
set -euo pipefail
die() { echo "antix-kiosk.sh: $*" >&2; exit 1; }

url=${1:-} user=${SUDO_USER:-}
conf=/etc/slimski.local.conf
nolink=/usr/local/share/model-citizens-nolink.html

[[ $url =~ ^http://[^#]*[?\&]pos= ]] || die "need the address with pos=, in quotes, like 'http://SERVER:4040/?pos=-1&look=2'"
[[ $EUID = 0 && -n $user && $user != root ]] || die "run this with sudo, as the user who shall show the town"
kiosk=$(getent passwd "$user" | cut -d: -f6)/model-citizens-kiosk
[[ -f $conf ]] || die "no $conf, this needs the login manager slimski"
command -v xset >/dev/null || die "xset is missing, try: apt install x11-xserver-utils"
browser=$(command -v "${2:-chromium}" || command -v "${2:-helium}") || die "no browser found, try: apt install chromium"
browser=$(realpath -s "$browser")

# The browser starts with this page, so the screen isn't black while the server doesn't answer
cat >$nolink <<'NOLINK'
<!doctype html><meta charset="utf-8"><title>Model Citizens</title>
<style>body{margin:0;height:100vh;display:grid;place-content:center;text-align:center;background:#1b1f3b;color:#fff;
font:22px sans-serif}b{font-size:64px}</style>
<div><b>NO LINK</b><p>The server isn't answering. Trying again...<p id="url"></div>
<script>
const url = location.hash.slice(1);
document.getElementById('url').textContent = new URL(url).origin;
async function connect()
{
  try {
    await fetch(url, { mode: 'no-cors', signal: AbortSignal.timeout(5000) });
    location.replace(url);
  } catch {
    setTimeout(connect, 2000);
  }
}
connect();
</script>
NOLINK
chmod 644 $nolink

# xset turns off the screen saver and power saving. The zeros keep it off when antiX turns it on again after
# the lid was closed. xset fails and ends the loop when the X server is gone.
# A new profile avoids questions after a power cut.
install -T -o "$user" /dev/stdin "$kiosk" <<KIOSK
#!/bin/bash
# Made by antix-kiosk.sh. The number after pos= is the position.
url=${url@Q}
browser=$(printf %q "$browser")
profile=~/.cache/model-citizens
mkdir -p ~/.cache
exec >~/.cache/model-citizens.log 2>&1
while xset s off dpms 0 0 0 -dpms; do
  # Without a window manager, Chromium needs the size. It makes a window of exactly the screen size smaller.
  read -r w h < <(xrandr | sed -n 's/.* current \([0-9]*\) x \([0-9]*\),.*/\1 \2/p')
  rm -rf "\$profile"
  "\$browser" --kiosk --user-data-dir="\$profile" --window-position=0,0 --window-size=\$((w+1)),\$((h+1)) \\
    --no-first-run --password-store=basic --disable-features=Translate "file://$nolink#\$url"
  sleep 2
done
KIOSK

# Closing the lid would lock the screen
[[ ! -f /etc/default/acpi-support ]] || sed -i 's/^LOCK_SCREEN=.*/LOCK_SCREEN=false/' /etc/default/acpi-support

# slimski uses the last line of each kind
sed -i '/^# model-citizens begin/,/^# model-citizens end/d' $conf
[[ -z $(tail -c1 $conf) ]] || echo >>$conf
cat >>$conf <<CONF
# model-citizens begin
autologin_enabled true
default_user $user
atlogin_cmd setsid $kiosk
# model-citizens end
CONF
echo "After the next boot, $user shows $url with $browser"
