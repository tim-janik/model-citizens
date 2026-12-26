# Model Citizens: spec for agents

A snowy toy town at dusk that runs across a row of mismatched screens. One Node process owns the town; each screen shows its own slice and draws it itself. Built for a Chaos Congress living room: old ThinkPads, a netbook, whatever else joins.

The code is the reference for exact behaviour. This file holds what the code doesn't tell you: the rules, the reasons and the traps. Paths are relative to the package root.

## 1. Invariants

1. **One world, in millimetres.** Drawing code uses mm, never pixels or percentages. People are the same physical height on a 10" netbook and a 24" monitor. That illusion is the whole trick.
2. **Every look draws the same town.** Looks 0–4 differ in rendering only. Silhouette, position, colour identity and timing stay the same, so a train can leave a 16-colour screen and enter a 3D one.
3. **Drawing is a pure function of (town state, server time).** No `Math.random()`, `Date.now()` or per-frame accumulation in drawing code. Use `rnd(n)` with a stable seed; for flicker, `rnd(Math.floor(t*rate)+i)`. Two screens at the same `t` must agree.
4. **The server decides, clients draw.** Anything random or lasting happens in `server.js` and reaches clients as state or as an event with a start time.
5. **Outside the screens is mountain.** The first screen has the slope and tunnel on its left, the last (if there are 2+) on its right. Whatever leaves one end comes back at the other after a pause.
6. **No dependencies, no build step, no internet.** Plain JS and a vendored `three.min.js` (r160). It must run on a LAN with no uplink.
7. **Looks 0–2 also run without a browser**, on the small canvas in `tiny/feed.js` (limits in §4).

## 2. Files

| File | Role |
|---|---|
| `server.js` | layout, train plan, people, events, HTTP + SSE |
| `web/sim.js` | shared motion; `stateAt(W,t)` turns server state into what a screen draws |
| `web/art.js` | all 2D drawing, also loaded by the server and the tiny route. Exports `ART` |
| `web/art3d.js` | look 4. Exports `ART3D.{make,draw}` |
| `web/client.js`, `web/index.html` | setup page, clock sync, render loop, keys |
| `tiny/feed.js`, `tiny/tinytown.c` | server-side drawing for 32-bit machines, and the framebuffer client |
| `server/aux/antix-kiosk.sh` | sets up antiX to start the browser after boot |
| `server/aux/antix-tinytown.sh` | sets up antiX to start tinytown on tty1 after boot |
| `server/aux/antix-server.sh` | sets up antiX to start the server, DHCP on eth0 and the browser after boot |
| `server/aux/antix-wlan.sh` | keeps the WLAN of antiX as the main connection next to the town's eth0 |

`web/art.js` and `web/art3d.js` are source, edit them directly. The server loads `art.js` at start: restart it after a change. Open pages reload themselves when they reconnect and `version()` in the server differs from the one in their `<html data-v>`.

## 3. World

`y` points up. Feet line is `y=0`; the screen bottom is `y=-26` (`BOT`). Screens are 34 mm apart (`GAP`), and that gap is real world space that things walk through. `S.x0` is a screen's left edge in world mm.

| y (mm) | What |
|---|---|
| −26…−17 | near snow, whitest |
| −24…0 | foreground props (`fg`, `fa`) |
| −4…1.5 | path; walkers have `foot` −2…2 |
| 7.5…12 | ballast, sleepers, rail |
| **12** | base of buildings and trains |
| 24 | height of an adult without hat (`24/29` mm per figure unit; kids ×0.78) |
| 46–52 | lamp heads; smoke starts at 49 and rises |
| 26±, 44± | near and far hills (`hillMid`, `hillFar`, both functions of world x) |

Free height above the feet line is `S.H = screen height − 26`. Design for `H≈101` (IdeaPad S10) and let the building grow or gain extras on taller screens (messe: TV tower at `H>124`; hack: second floor at `H≥146`). Keep the top at or below `H−8` or so. The moon appears at `H>150`, the blimp at `H≥158`.

2D order, back to front: sky, hills, ground, pines, building `st`, mountain **|** blimp, building `an`, smoke, train, mountain front mask, lamps, walkers by `foot`, mountain spur, `fa`, `fg`, ducks, snowfall. Left of the bar is painted once per layout, the rest every frame. So **the train passes in front of buildings, and people in front of the train**: put a building's story above y≈45, or accept that it hides for a few seconds.

Lots: each mountain end takes 70 mm. The remaining `room` gets `clamp(floor((room+30)/225),1,5)` buildings. A machine keeps its buildings when neighbours join. After `turn` minutes (default 10, 0 never) `nextScene()` replaces them all.

## 4. Looks

| look | `p.t` | dots/mm | Character |
|---|---|---|---|
| 0 Chunky | 0 | 0.57 | 16 fixed colours, ordered dither, hand-placed 14-dot people (`fig8`) |
| 1 16-bit | 1 | 1.22 | 5 bits per channel, dithered sky and glow, dark outline on people |
| 2 Fine pixels | 2 | 2.08 | full colour, banded glow, dark outline on people |
| 3 Smooth | 3 | ≤5.2 | antialiased, real gradients, no outlines (`p.aa` is true) |
| 4 3D | 3 while drawing 2D parts | screen | toy diorama, see §8 |

Dots per mm are targets, rounded to whole-pixel blocks. The table exists twice: `PPM` in `client.js` and in `feed.js`.

Write one drawing for all looks and branch on `p.t` only to remove detail or keep something legible:

- At look 0 one dot is 1.75 mm. Anything thinner still becomes one full dot, so fine lines get *heavier*. Drop them (`if(p.t>0)`), widen window spacing (messe uses 14 mm instead of 8) and simplify text.
- Features you need at look 0 should be at least 3.5 mm (2 dots) and differ in *brightness*, because hues merge in 16 colours.
- 16 colours: `#10131f #2a2f52 #4a4a8c #8a6fa8 #e08a7a #ffc48a #ffe9a8 #f2b632 #d6402b #7a2a2a #2f6b4f #5fae7a #3f86b5 #a9cfe6 #ffffff #8d96a8`. Hex colours are mapped automatically; `rgba()` strings bypass the mapping, so don't use them at looks 0 and 1.

**Raw canvas calls** (`p.g`) at looks 0–2 may use only `fillStyle` (hex, `rgb()`, `rgba()`), `fillRect`, `clearRect`, unscaled `drawImage(img,x,y)`, whole-canvas `getImageData` and `globalAlpha`. The Node canvas has no paths, gradients, transforms, `fillText` or named colours. Anything richer goes behind `if(p.aa)`. Pen methods are safe everywhere.

## 5. Art direction

**Mood.** Blue hour after snowfall, warm light in every window, everyone up to something. A wooden toy train set built by hackers. Cosy and slightly absurd; never grim, ironic or neon.

**Colour.** The world is cool, life is warm. Sky, snow, shadow and mountain run from peach through violet to navy. Saturated red, yellow and orange belong to people, trains, light and signs. If a new building competes with the train for attention, mute its walls.

| Role | Colours |
|---|---|
| Sky, by height in mm | 10 `#ffd3a0`, 34 `#ffb98f`, 58 `#e58f90`, 84 `#a673a4`, 112 `#63569a`, 145 `#343a78`, 195 `#1b2250` |
| Snow: lit, shade, path | `#f4f7ff`, `#bcc4e6`, `#c9d3ee` |
| Lit window, lamp, brightest | `#ffd772`, `#ffe9a8`, `#fff3dc` |
| Darks: outline, iron, opening | `#231f3a`, `#2b2640` / `#3a3550`, `#14131f` |
| Accents: red, yellow, orange | `#d6402b`, `#f2b632`, `#f07a2c` |
| Accents: blue, green, violet | `#3f86b5`, `#5fae7a`, `#8a6fa8` |
| Brick: wall, shade, light | `#b5614a`, `#8c4438`, `#d98a66` |
| Slate roof: light, dark side | `#3d5a80` / `#39425f`, `#2c4466` / `#2a3150` |
| Wood: dark, mid, light | `#5a3a26`, `#8a5a34`, `#a5703f` |
| Mountain: body, dark, facet | `#4a4a8c`, `#3a3a78`, `#56549b` |

Reuse these before adding a hue. Derive shades with `dk(c)`, which mixes toward night violet, and `lt(c)`, which mixes toward warm cream. Never shade with black or white, and use `#14131f` in place of black.

**Form.**

- Flat fronts, seen straight on. No perspective or side walls in 2D; depth is a darker strip on the **right** and sometimes a light edge on the left. Pitched roofs get a darker right part.
- Two or three tones per material, then stop. Buildings have no outline. Moving things on the path do at looks 1–2, because they must read against anything.
- Round, stubby, slightly oversized: big heads, fat chimneys, small doors. Most doors are 13–20 mm high although people are 24; that is toy scale, not a mistake.
- Snow lies on every upward-facing edge (`snowcap`, or a `#f4f7ff` strip on sills). A bare roof looks unfinished.
- One silhouette you can recognise from three metres at look 0. Check it as a solid shape before adding windows.
- Irregularity comes from `rnd`: some windows are dark, a few bricks differ. Even patterns look like wallpaper.

**Life.** Each building has one loop in `an` that rewards watching for ten seconds and suggests somebody lives there: a kettle, a server rack, an angler who gets a bite. Slow and small by default (periods of 2–10 s). Flashing stays below 3 Hz. Loud motion is reserved for things someone triggered.

**Text.** Signs in the world are German and short (`ABFAHRT`, `GL 2`, `MESSEHALLEN`), in capitals. Interface text is plain English. The 3×5 pixel font has A–Z, 0–9 and `: . - > ! ? + /`; umlauts must be spelled out (`SIM.ascii`). Text needs about 4 mm of height at look 1 to be legible.

**Real places and references.** Make them recognisable by type, material and one or two landmark features, redrawn in this town's proportions (the Strafjustizgebäude is brick and sandstone with a stepped gable and two turrets). The rocket house and window-light tower are original designs, not copies of Fairy Dust or the Blinkenlights building. No borrowed characters, logos or portraits of real people.

**Setup page.** Yellow `#f6be3b`, ink `#2a1704`, action red `#b3261a`, cards `#8fa0dc` and `#fff3d0`. Heavy Trebuchet, solid drop edges (`0 7px 0`), no blur shadows, text at least 15 px, visible focus rings.

## 6. Drawing API

`p` is a `Pen`; its origin for a building is the middle of the lot on the feet line. `rect` and `rr` take the **bottom-left** corner. `c` is always a colour.

| Call | Notes |
|---|---|
| `p.rect(x,y,w,h,c)`, `p.rr(x,y,w,h,r,c)` | plain and rounded box; `rect` is never thinner than one dot |
| `p.ell(cx,cy,rx,ry,c)`, `p.poly([[x,y]…],c)` | |
| `p.line(x1,y1,x2,y2,width,c)` | round caps at look 3 |
| `p.vgrad(x,y,w,h,[top…bottom])` | gradient, dithered at looks 0–2 |
| `p.glow(x,y,r,c,alpha)` | light halo; costly at looks 0–2, so few and small |
| `p.text(str,x,baseline,height,c,'c'/'l'/'r')` | |
| `p.sub(x,y,scale,flip)` | child pen, for props with their own units |
| `p.X(x)`, `p.Y(y)`, `p.s`, `p.c(hex)` | to pixels, dots per mm, colour for this look |
| `win(p,x,y,w,h)`, `lamp`, `pine(p,x,y,h,dark)` | window with frame and snowy sill, lamp, tree |
| `bricks(p,x,y,w,h,c1,c2,seed)`, `snowcap(p,x0,x1,y,h)` | texture; uneven snow |
| `duck(q,tier)` | about 20 units long; use through `p.sub` |
| `person(p,cit,id,x,foot,phase,dir,still,{in:1})` | cached figure; `in:1` for indoors |

For places with people in them: `who(p,n,x,y,t,dir)` draws citizen number `n` of `ALL` standing there, `counter` and `hide` put somebody behind a counter, `mask` paints over legs (in 3D it cuts them out of the picture in front), `sign`, `ground`, `steam`, `bubble`, `hoop` (an ellipse as a line), `heart`, `waffle`.

Helpers inside `art.js`: `rnd(n)` 0…1, `clamp`, `mix(a,b,t)`, `dk`, `lt`, `RES` (residents), `CIT` (named citizens), `VOL` (volunteers: name → number in `ALL`).

State `c` handed to `an` and `fa`: `t` seconds, `X(t)` train nose in world mm or `null`, `hour`, `min`, `clock`, `rows` (departures), `launch` (seconds since the countdown began, or `null`), `word` (typed text), `party` (talk is on), `pizza`, `waffle` (people eat there), `angels` (everybody has a halo), `bof` (`{x,s,end}`: a small session at world x with topic s), `storm`, `ducks`, `walkers`.

`SPR` caches sprites. A key must contain everything that changes the picture, always including `p.t` and `p.s.toFixed(3)`.

## 7. Adding things

### Building

Register it in `BLD` and add its key to `ORDER` (earlier is handed out sooner). That is enough for the server, the setup page and all five looks.

| Field | Meaning |
|---|---|
| `n`, `w` | display name; footprint in mm, 96–220. Pines keep clear of it; lamps stand at ±0.46 `w` |
| `st(p,S,H)` | static part, painted once per layout. Put as much as possible here |
| `an(p,S,H,c)` | moving part, every frame |
| `fg(p,S,H)`, `fa(p,S,H,c)` | optional foreground, static and moving, y −26…34. 2D only |
| `hall:1` | the crowd runs here when a talk starts |
| `food:1`, `waffle:1`, `coffee:1` | the crowd runs here for pizza, waffles, coffee. Who passes one of the last two may get some, too |
| `dance:1` | most people who end a walk within 80 mm of the middle stay and dance |
| `stop:1` | the train stops with its nose 128 mm right of the centre |

Worked example, complete and tested in every look. Insert before `const ORDER` in `web/art.js`:

```js
// ---- signal box: a glazed cabin on a brick base
BLD.signal={n:'Signal box',w:96,st(p,S,H){const B='#b5614a',D='#8c4438',Tr='#f2e3c8',R='#3d5a80',R2='#2c4466',top=Math.min(H-20,84),fl=top-31;
 // base: wall, shaded right side, door, small window
 p.rect(-26,12,52,fl-12,B);bricks(p,-26,12,52,fl-13,'#a65441','#c26e54',21);p.rect(19,12,7,fl-12,D);
 p.rect(-19,12,10,19,'#2a2f52');p.rect(-12,20,1.2,1.8,'#f2b632');win(p,3,20,9,10);
 // cabin: overhanging floor, a band of lit glass, posts
 p.rect(-33,fl-3,66,3.4,Tr);p.rect(-31,fl,62,29,'#ffd772');p.vgrad(-31,fl,62,14,['#ffc861','#ffe9a8']);
 for(let x=-31;x<=31;x+=p.t===0?15.4:10.2)p.rect(x-.6,fl,1.4,29,'#4a2c34');p.rect(-31,fl+19,62,1,'#4a2c34');
 // roof, right half darker, snow on top
 p.poly([[-37,top-2],[37,top-2],[25,top+10],[-25,top+10]],R);p.poly([[10,top-2],[37,top-2],[25,top+10],[10,top+10]],R2);snowcap(p,-25,25,top+9.4,2.4);p.rect(-37,top-3,74,1.6,'#f4f7ff');
 // stair on the left, signal mast on the right
 for(let i=0;i<7;i++)p.rect(-45+i*2.2,12+i*(fl-15)/7,5,1.4,'#8d96a8');p.line(-44,20,-29,fl+5,.8,'#3a3550');
 p.rect(39,12,1.8,48,'#3a3550');p.rr(35.4,46,9,15,2,'#14131f')},
 an(p,S,H,c){const top=Math.min(H-20,84),fl=top-31;
 person(p,RES[2],'R2',-8,fl+.6,c.t*.4,1,true,{in:1}); // the signaller
 // green while a train is in town, red otherwise
 const near=!!c.X&&c.X(c.t)!==null;p.ell(39.9,57,2.4,2.4,near?'#4a2c34':'#ff6a5a');p.ell(39.9,50.4,2.4,2.4,near?'#5fe39a':'#2f6b4f');
 if(p.t>=2)p.glow(39.9,near?50.4:57,9,near?'#5fe39a':'#ff6a5a',.4)}};
```

What makes it fit: known materials, dark right side, snow on the roof, one lit band as the focus, a resident, a light that reacts to the town, and it still fits at `H=101`.

### Citizen

Append to **`RES`** (`{skin,hair,top,leg,hat,hc,acc,ac,kid?,mark?,bird?}`; `mark` is `cross` or `vest`, `bird` is the penguin). Walkers are indexed through `ALL = CIT + RES`, so inserting anywhere else renumbers everybody. Then add the new index to `order` and a speed (38–58 mm/s, pedal cars up to 64) to `SPEED`, both in `server.js`. Name volunteers in `VOL`. The population is `5 + town length/100`, so late entries in `order` appear only in long rows.

Hats: `beanie phones bun cone hood cat top antenna halo cap chef none`. Carried: `none pack laptop balloon cable sled cane flag wings medkit stop bands dect waffles car camera cup`. A new one needs three drawings: `fig8` (whole dots), `figN` (figure units, 29 = adult, facing right) and `man` in `art3d.js`. A figure's sprite has room for about 60 units up, 50 behind and 39 ahead; beyond that it is clipped. Keep skin tones, ages and roles mixed, and make each person tellable by hat and top colour alone.

### Train car

Add a case to `car()`, an offset to `COFF` (cars are 66 mm apart), raise `TRAINLEN` to 6 more than the last offset, raise the loop start in `train()`, and add a matching block after the last car in `art3d.js`. The exit distance in `planTrain` (`L+330`) must stay larger than `TRAINLEN`.

### Event or key

1. In `key()` in `server.js`, push `EV('name',{…})`. Events carry their start time and live 30 s.
2. In `SIM.stateAt`, turn it into a field derived from `t-e.t`.
3. Draw it in `drawView` or a building's `an`, **and** in `draw` in `art3d.js`.
4. Add the key to the lists in `index.html` and `README.md`.

Taken: D, T, P, K, W, A, B, H, L, J, S, F2, F5 and F9. Every letter or digit also appears in the tower windows. The tiny client forwards only letters, digits, `!` and `?`.

## 8. 3D

A toy photograph of the same town: camera 900 mm away, tilted down 14°, low warm sun from the front left, violet rim light, soft shadows, matte materials (`roughness` .82; paint and rubber .3–.4). `z` points at the viewer: walkers near 0, lamps −22, track −45, building fronts −74, foreground 34–62. The train is scaled by `KT` so that its on-screen position matches 2D at the bezel.

Buildings come for free: `solid()` paints `st` at 4 dots/mm and extrudes each column of opaque dots; narrow parts become thin, and wide tops are covered in snow. `an` is laid over the front as an unlit picture, about 11 times a second. Consequences:

- Holes in `st` become holes in the building. Avoid stray half-transparent dots around the silhouette.
- Pixels with red >225, green >170 and blue more than 80 below red **glow**. Lit windows should fall in that range; pale walls should not.
- `fg` and `fa` are not drawn. Model those props by hand in the `for(const b of B)` block, as for `station`, `hack`, `hut`, `pizza` and `lounge`. The pedal cars of `kids` are people from `man()`, placed by `ART.karts(t)`.
- Use `S.d3` in `st` to leave out backdrop items such as trees or the sun.
- Extruded roofs have no slope towards the viewer. For a real one, leave it out of `st` with `S.d3` and add `roof()` or `hip()` after `solid()`, as for `station`, `court` and `hut`. Model heights there are 13 less than in `st`.
- Set a depth other than 34 in the `solid(b, …)` call if the building needs it. Its third argument is a height above which the front is only a thin gable.

Full models (`square`, `rocket`) `continue` before `solid()`. Build with `box`, `cyl`, `ball`, `add` and `M`. Everything static is merged by `merge()`; **anything you animate must go into its `stop` set**, or it freezes.

## 9. Server and motion

`W`, sent whole on each change: `epoch, tz, v, L` (town length), `ms[]` (`id,name,pos,look,w,h,x0,first,last,lost,blds:[{k,x}]`, with `x` relative to the screen), `train[]` (segments `{t,x,v,a}`), `ws[]` (walkers `{c,f,x,t,v,e,m,d}`: citizen, foot offset, position at `t`, speed until `e`, mode), `evs[]`, `bof` (a small session or `null`). A walker's `g` is `waffle` or `coffee` in the hand until `gt`.

- Train: 96 mm/s, accelerates at 58 mm/s², stops 5.5 s. Walking cycle: 17.5 mm per loop, running 25; match feet to distance, not time.
- Walker modes: `idle walk toq q stuck run party pizza waffle coffee dance tobof bof hurt aid hid`. T, P, W and K (`CALL`) set `meet`: everybody runs to the first building with that field within reach. The next one has to wait until it is over. A dropped machine is `lost` for 45 s (`--hold`): people queue at its edge and trapped ones stand still. Then the row closes.
- `bof()` gathers up to 5 people within 420 mm around a sign, `slip()` makes one sit down until the medic has been there. Both run on a key and by themselves, never during a `meet`.
- `layout()` moves people and train into the new coordinates. Anything new that has a world position must pass through `shift()`, or end there, as `bof` and `hurt` do.
- `arrange()` hands out buildings: free ones that fit first, longest unseen first. `nextScene()` uses it without `layout()`, so nobody stops walking. It waits for a gap between trains with no `meet` and no launch, because these depend on where buildings are.
- Launch: countdown 0–3 s, climb to 9, away to 13, parachute to 21, normal at 23 (`flightY`).
- Tiny stream: header `TT1\n`, then `u16` width, height, zoom; per picture a `u32` byte count and runs of `[u16 skip][u16 n][n × RGB565]`, little endian. Changing it means changing `tinytown.c` and rebuilding `tinytown-i386`.
- There is no login. Treat names, keys and query values as hostile: clamp numbers, cap lengths, and use `textContent`, never `innerHTML`.

## 10. Checking your work

Save as `web/sheet.html`. It shows one building in all looks at three screen heights and needs no server.
Real screens are rarely a whole number of mm high, so keep the odd 155.7.

```html
<!doctype html><meta charset="utf-8"><title>sheet</title><style>body{margin:0;background:#fff;font:12px sans-serif}canvas{display:block}div{display:inline-block;margin:4px;vertical-align:bottom}</style><body>
<script src="art.js"></script><script src="three.min.js"></script><script src="art3d.js"></script>
<script>
// sheet.html?k=messe&t=7&end=first|last&launch=5&nose=150&party=1&pizza=1   one building, every style, three screen heights
const Q=new URLSearchParams(location.search),k=Q.get('k')||'messe',T=+(Q.get('t')||7),end=Q.get('end'),PPM=[.57,1.22,2.08,4,4],W=260,X0=300;
const num=n=>Q.has(n)?+Q.get(n):null,nose=num('nose');
const st={t:T,L:1400,X:q=>nose===null?null:X0+nose+(q-T)*96,hour:20,min:40,clock:'20:40',rows:[['20:41','X61','GL 1'],['20:42','X200','GL 2']],launch:num('launch'),word:Q.get('word')||'',party:Q.has('party'),pizza:Q.has('pizza'),ducks:[],storm:Q.has('storm'),
 walkers:(Q.get('c')||'0,5,2,3,11').split(',').map((c,i)=>({c:+c,x:X0+50+i*42,foot:i%3-1,d:i%2?-1:1,still:i===3,ph:.13+i*.2,hop:0,eat:Q.has('pizza')}))};
for(const h of[127,155.7,211])for(const look of[0,1,2,3,4]){
 const s=PPM[look],px=[Math.round(W*s),Math.round(h*s)],o={w:W,h,px,tier:Math.min(3,look),x0:X0,first:end==='first',last:end==='last',blds:ART.BLD[k]?[{k,x:end==='first'?160:end==='last'?100:130}]:[]};
 const c=ART.mkCanvas(...px),g=c.getContext('2d'),box=document.createElement('div');
 try{if(look<4)ART.drawView(ART.makeView(o),g,st);else{const v=ART3D.make(o);ART3D.draw(v,null,st);g.drawImage(v.el,0,0)}}catch(e){box.append(String(e.stack))}
 c.style.cssText=`width:${W*1.4}px;image-rendering:${look<3?'pixelated':'auto'}`;box.append(`look ${look}, ${h} mm`,c);document.body.append(box)}
</script>
```

```sh
chromium --headless --hide-scrollbars --allow-file-access-from-files \
  --use-angle=swiftshader --enable-unsafe-swiftshader \
  --window-size=1880,780 --screenshot=/tmp/sheet.png "file://$PWD/web/sheet.html?k=signal"
```

Look at the picture; most faults here are visual. Done means:

- [ ] All 15 cells render with no error text, and nothing important is cut off at 127 mm.
- [ ] Recognisable at look 0 when you squint, and clearly the same object in all five looks.
- [ ] Still good with `&nose=250` (train in front), `&end=first` and `&end=last` (mountain beside it).
- [ ] Two different `t` values show the animation; the same `t` twice gives the same picture.
- [ ] `node server.js` starts and `/row` lists the building. For server or raw-canvas changes, also run `tiny/tinytown-i386 127.0.0.1 -p 0 -s 1 -b KEY -t 1400x1050 -d /tmp/fb`, which draws into a file.
- [ ] For motion or layout changes: two browser windows side by side, with something crossing the gap, then one window closed.

Budget: the X61 has to manage look 2 at 24 pictures/s. Keep `an` to a few dozen shapes, no per-pixel loops, and no canvas creation outside a cache.

When several agents work in parallel, give each one its own `BLD` block and let one of them merge `ORDER`, `RES` and the server lists.

## 11. Known issues

- **`S.bx` is wrong in 2D `an`.** It is set per building only while `st` runs, and afterwards holds the last one. Until `drawView` sets it, use `S.x0 + p.ox/p.s` for the building's world x in 2D.
- 3D: the blimp exists only in 2D.
- Look 1: `MESSEHALLEN` is slightly wider than its sign.
- Not yet tried on real hardware when this was written: the framebuffer client on a real console, and frame rates on the X61, X200 and X220.
