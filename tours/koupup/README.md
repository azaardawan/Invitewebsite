# KOUPUP café: virtual tour model

The owner's 3D scan of the café (`21_11_2026.glb`, 2026-11-21) rebuilt in the site's animation style, to scale: every
wall, opening, level, step and piece of furniture stands where the scan has it, in the scan's own coordinates (metres,
Y up). The scan itself is the café's and is not kept in the repository.

- `build.js`: the building (floors, walls, the glass front and its door, ceilings with their LED coves, the terrace and
  its roof, both staircases, the street, the sky) and the signs (KOUPUP, the KOUP pillar, کوپ).
- `rooms.js`: where everything stands, room by room (north lounge, middle room, bar, toilets, terrace).
- `furniture.js`: the furniture kit (lounge chairs, armchairs, sofas, live-edge table, round chairs, plants, shelves…).
- `people.js`: the staff's skinned bodies on one skeleton (hands with fingers, knees, ankles; eyes, lids, brows), see
  docs/TOURS.md "People".
- `real.js` (owner, 2026-12-08): the staff are the owner's MakeHuman model (`models/barista1.fbx`) on the tour's
  skeleton, with recorded Mixamo movement (`models/clips/*.fbx`), see docs/TOURS.md "Realistic staff". Their hands'
  measurements ride in the model (`measureHand`) so grips fit their own fingers (docs/TOURS.md "Hands that fit").
- `barista.js`: the barista (`realPerson('BARISTA', …)`: the model's hair, a beard, a mole, the navy KOUP T-shirt whose
  prints are the owner's photos `models/shirt_front.jpg`, `shirt_back.jpg`), his places (the machine, the cookie pile on
  the back counter). Every chair is a seat and every table a place to put a coffee down (`seat()`, `tableTop()` in
  `lib.js`; `SEAT_<n>` nodes in the model).
- The second member of staff (`cleaner()` in `barista.js`): the same model changed (darker skin, buzz cut, no beard,
  shorter and broader), the shirt in olive green (`models/shirt_*_olive.jpg`), going round the main floor with a cloth
  and wiping the tables (his round: `CLEANER_stop_<n>`).
- `bar.js` and `menu.json` (owner, 2026-11-24): KOUP's menu (`menu/make.py` reads the café's online menu,
  https://koupofficial.com/azadi, and writes `menu.json` with how each drink is made, and `menu/photos.jpg`), the syrup
  rack along the window (labelled KOUP bottles and jars), the cold station (clear cups, garnish tray, milk, soda, water,
  ice, blender), the pitcher and cups at the espresso machine (turned to face the barista), the till, and the café's
  paper menu on every table.
- The Christmas tree with its gifts (owner, 2026-12-08, item #156): modelled in Blender after the owner's photo scan
  (the scan itself was too messy to use: a corner of a room with the floor, the cabinet and loose scraps in it). In
  `models/tree/`: `make_textures.py` draws the gifts' five wrapping papers and the flocked fir sprigs, `make_tree.py`
  (`blender -b --factory-startup -P tours/koupup/models/tree/make_tree.py`) builds the tree (sprigs on cards along about
  a thousand drooping branches, a warm glow inside, fairy lights, red and gold baubles, the red and gold «2027» signs and
  a bow, the red skirt with its white trim, ten gifts) and writes `christmas_tree.blend` (to open in Blender) and
  `models/tree_gifts.glb` (55,000 triangles, 3.5 MB). The year is `YEAR` at the top of `make_tree.py`. In the café it
  stands 2.13 m tall (under the 2.74 m beam between the rooms; `TREE` in `rooms.js`) against the walnut cabinet with the
  gramophone, drawn a little towards the lounge; the waiter's walkway goes round its west side
  (`NAV` 31–33 in `nav.js`).
- `guests.js` (owner, 2026-12-14): the café's guests at work, two young doctors in scrubs at the north lounge's coffee
  table (laptops on the table, notebooks on their laps, their medical books stacked between) and a young architect at
  the west end of the long walnut table (laptop with a rendered room, mouse, pad); the people and their things are in
  `models/guests/` (its README: how they're made, credits). Each is posed and recorded here into one loop.
- `lib.js`: shapes, textures and materials. Every piece of furniture gets an invisible block (`COLLIDER_…`) so visitors
  walk round it; leaves, rugs and shadows are `NOCOLLIDE_…`; visitors start at `START` (the foot of the north stairs).

Items: every piece of furniture and decor is an item `ITEM_<code>` the owner can move and turn in Admin → Tours → the
editor; the codes are kept in `items.json` (never reuse a number; a moved item in code gets a new one).

Build: `node tours/koupup/export.cjs` → `tours/koupup/out/koupup.glb` (about 6.5 MB), then upload it in Admin → Tours.
Measured levels (scan coordinates): inside floor −1.24, terrace −1.45, inside ceiling 1.90 (LED cove at 1.62),
terrace roof 1.65, bar 1.55, toilets 1.20; the street falls from −2.5 (north) to −3.15 (south).

Blender (owner, 2026-12-07): `blender/koupup_in_blender.py` opens the café in Blender from `koupup.glb`. It sorts the
parts into collections, adds glass, ceiling lamps, sun and sky, and a camera where visitors start. It can export a
`.glb` back for a test tour.
