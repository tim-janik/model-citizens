# Model Citizens

A small town that runs across several screens. One machine is the server, the others open its web page.

See [SPEC.md](SPEC.md) for the design specification, protocols and development checks.

## Start the server (X220, Artix)

    sudo pacman -S nodejs
    cd model-citizens
    node server.js

It prints the addresses to open. Nothing else needs installing. Options: `--port 4040`, `--host 0.0.0.0`,
`--hold 45` (seconds that a machine which drops out keeps its place).

### All in one after boot (antiX with runit)

This starts the server and the full screen browser after boot, in 3D by default. It also makes a network for
the tinytown satellites on eth0: the server is 10.40.40.1 there and gives out addresses with DHCP. The WLAN
stays as it is, so connect it first. Unplug eth0, or other machines there get addresses from this one. Run it as
the user who shall show the town, reboot, and only then plug in the satellites:

    make
    sudo bash server/aux/antix-server.sh 'pos=0&look=4&name=X220t&inch=12.5'

`make` needs `cc` for 32-bit programs, Zig or `uv`. Instead, you can copy `web/three.min.js` and
`tiny/tinytown-i386` from another machine. Set up the satellites with 10.40.40.1 as `SERVER`, see below.
More than one needs a network switch. They can't reach the WLAN or the internet through the server.
A satellite that also uses its own WLAN needs this once, or it loses the internet while the cable is in:

    wget http://SERVER:4040/antix-wlan.sh
    sudo bash antix-wlan.sh

It also tries a lost WLAN again every 30 seconds. The server gets this with `antix-server.sh`.
The log is `/var/log/model-citizens.log`. After an update: `sudo sv restart model-citizens`. To undo it:

    sudo rm /etc/service/model-citizens*
    sudo sed -i '/^OPTS="${OPTS:-} -I eth0"$/d' /etc/default/connman
    sudo sed -i '/^denyinterfaces eth0$/d' /etc/dhcpcd.conf

Then get the desktop back as described for `antix-kiosk.sh` below, and reboot.

## Join with a browser (about 2 GB or more)

Open `http://SERVER:4040/`, pick a position, a drawing style and the screen size, then "Move in".
Position 0 is the server, minus is left of it, plus is right of it. The row can be as long as you like.

To start without the form:

    chromium --kiosk "http://SERVER:4040/?pos=-1&look=2&name=X61&inch=12.1"

| look | style | try it on |
|---|---|---|
| 0 | Chunky, 16 colours | anything |
| 1 | 16-bit console | anything |
| 2 | Fine pixels | X61, X200 |
| 3 | Smooth 2D | X200, X220 |
| 4 | 3D | X220 and newer; switches to style 3 by itself if there is no 3D |

More: `&bld=messe` picks the building to start with, `&fps=15` slows it down, `&turn=30` changes the scene
every 30 minutes (0 to 240, default 10, 0 keeps it). The next scene is the one that hasn't been in town for
the longest time. It appears in the next gap between two trains. The buildings:

| `bld` | what |
|---|---|
| `messe` `station` `blink` `court` | exhibition hall, station, window-light tower, courthouse |
| `heaven` | where the angels, the volunteers of the congress, sign up for shifts |
| `entrance` | security and wrist bands |
| `poc` `voc` `noc` | operation centres for phones (DECT), video, and network |
| `lingo` | interpreters in their booths |
| `round` `bof` | round table with the audience, and small "birds of a feather" sessions |
| `libre` | stalls of FSFE and FSF |
| `coffee` `waffle` `pizza` | coffee lab, waffle bakery, pizza corner |
| `kids` `lounge` `hack` | kids space with ball pit, Congress Lounge, hackspace |
| `rocket` `square` `hut` | rocket house, town square, hut and lake |

F2 shows frames per second. F9 opens the settings, and F9 there moves back in. F5 reloads.

### Start by itself after boot (antiX)

This logs in by itself and shows the town instead of the desktop. It needs the login manager slimski,
which comes with antiX, and Chromium or Helium. Run it as the user who shall show the town:

    sudo apt install chromium
    wget http://SERVER:4040/antix-kiosk.sh
    sudo bash antix-kiosk.sh "http://SERVER:4040/?pos=-1&look=2&name=X61&inch=12.1"

Nothing protects the download, so read the script first if you don't trust the network.
Then reboot. For another browser, add its command or full path at the end.
To change the position or the address, edit `~/model-citizens-kiosk` and reboot.
The screen saver, the screen lock (`LOCK_SCREEN` in `/etc/default/acpi-support`) and the power saving of the
screen are off. The screen says "NO LINK" until the server answers.
Messages of the browser are in `~/.cache/model-citizens.log`.
A closed browser starts again. Ctrl+Alt+F2 opens a text console. To get the desktop back:
`sudo sed -i '/^# model-citizens begin/,/^# model-citizens end/d' /etc/slimski.local.conf`

## Join without a browser (32-bit machines, 1 GB or much less)

The server draws the picture, a tiny program puts the dots on the Linux console. No desktop needed.

    wget http://SERVER:4040/tiny/tinytown-i386
    chmod +x tinytown-i386
    ./tinytown-i386 SERVER -p -3 -s 0 -n S10 -i 10.2
    ./tinytown-i386 SERVER -p -2 -s 1 -n T41p -i 14.1

Run it on a text console (Ctrl+Alt+F2). Your user has to be in the group "video":
`sudo usermod -aG video $USER`, then log in again. `-s` is the style (0, 1 or 2),
`-r` the minutes until the scene changes (default 10, 0 never). F5 quits.
`-a` smooths the edges and needs about twice the processor time. It works if a dot is 2x2 or 3x3 pixels.
`./tinytown-i386 --help` lists all options.
Ctrl+Alt+F1 to F6 still switch between the text consoles. "NO LINK" shows while the server doesn't answer.
To build `tiny/tinytown-i386` on the server, run `make`. If `cc` can't link a static
32-bit program, Make uses Zig or, if Zig isn't installed, downloads it via `uv`.
For offline builds, install GCC multilib or Zig first, or let `uv` cache Zig while online.
`make clean` removes the binary but keeps the checked-in three.js for offline use.

### Start by itself after boot (antiX, without a browser)

This turns the desktop off, logs in on the first text console only and starts tinytown there. The options
are those of tinytown. Run it as the user who shall show the town, then reboot:

    wget http://SERVER:4040/antix-tinytown.sh
    sudo bash antix-tinytown.sh SERVER -p -3 -s 0 -n S10 -i 10.2

Each start downloads tinytown from the server again. After a crash or F5 it starts again, too.
"NO LINK" shows until the server answers. Ctrl+Alt+F2 to F6 are for logging in as usual.
To change the position or the other options, edit `~/tinytown-start` and reboot. To get the desktop back:

    sudo rm /etc/profile.d/tinytown.sh
    sudo sed -i '/tty1/s/ --autologin [^ ]*//' /etc/sv/getty-tty1/run   # /etc/inittab with sysvinit
    echo /usr/bin/slimski | sudo tee /etc/X11/default-display-manager

## Keys, on any machine

D rubber ducks, T a talk starts, P everybody runs to have a pizza, L the rocket house takes off,
J everybody jumps, S snowstorm, K coffee break, W waffles for everybody, A everybody is an angel,
B a small session around a sign, H somebody slips and the medic comes to help.
B and H also happen by themselves. People who pass the Congress Lounge stop there to dance, and the
coffee lab and the bakery give them something for the way. The baker walks around with free waffles.
Digits also dial on the big phone.
Letters and digits also light up in the windows of the tower. A click drops one duck.

## What happens when a machine goes away

Cable pulled: people queue at the edge for 45 seconds, then the row closes up.
Page closed: the row closes up at once. A machine that comes back at the same position gets its building back.
The first screen always has the mountain on its left, the last one on its right.

## After an update

Restart the server. Each browser notices the new files when it reconnects, reloads by itself and takes its
old place. Full screen started with "Move in" ends with the reload; the next key or click brings it back.
`chromium --kiosk` stays full screen.

## Keep it at home

There is no password. Anyone who can reach the port can join, and press D. Don't open it to the internet.

## Files

`server.js` row of machines, people, train. `web/sim.js` motion shared by server and screens. `web/art.js` all 2D drawing.
`web/art3d.js` 3D. `web/client.js` the page. `tiny/` the route for old machines.
`server/aux/antix-kiosk.sh` makes antiX start the browser after boot, `server/aux/antix-tinytown.sh` tinytown,
`server/aux/antix-server.sh` the server, a network for the satellites and the browser. `server/aux/antix-wlan.sh`
keeps the WLAN as the main connection.
`web/three.min.js` is three.js r160 (MIT licence, (c) three.js authors).
`make -B vendor` downloads it again with curl and verifies its SHA-256 checksum.
