# KOUP's guests at work (owner, 2026-12-14)

Three people who sit in the café doing their own thing (`../../guests.js` poses them in their chairs and records each
one's loop):

- **DOCA**: a young doctor (21), green eyes, dark wavy hair, dark-blue scrubs; the olive lounge chair east of the north
  lounge's coffee table (#112). Laptop on the table, notebook on her lap.
- **DOCB**: a young doctor (21), blue eyes, long honey-brown hair, green scrubs; the olive lounge chair north of the
  same table (#114).
- **ARCH**: a young architect (22), black hair, glasses, a light-blue shirt and charcoal trousers; the west end of the
  long walnut table in the middle room. His laptop shows a rendered living room in a 3D program; a mouse; a pad with a
  floor plan.

Their chairs take no visitors (`taken` in `rooms.js`).

## Files

- `doctorA.glb`, `doctorB.glb`, `architect.glb`: each person standing (Y up, metres, facing +Z), skinned on MakeHuman's
  default skeleton, its colours baked into its textures (skin 1024 px, the rest 512 px or less, JPEG where opaque).
- `props.glb`: their things, modelled in Blender: three laptops (`laptopA|B|M`, aluminium, keys, trackpad, the lid
  with its screen), two open notebooks with handwritten notes (`notebookA|B`), three pens (`penA|B|M`, the tip at −Y),
  the mouse on its pad (`mouseM`), the architect's pad (`notepadM`) and three medical books (`bookA|B|C`).
- `blender/`: the scripts that made them (below).

## How they're made

The people are built by my own script from MakeHuman's **data** files (`blender/mhbuild.py`: the base mesh, the
shape targets, the clothes' and hair's proxy files, the skeleton and its weights), never by running MakeHuman's or
MPFB's code. The data is downloaded into a work folder (`GUESTS_WORK`, default `~/guests-work`):

- `mpfb_a3/src/mpfb/data`: MPFB2's data folder (github.com/makehumancommunity/mpfb2, `src/mpfb/data`: the base mesh,
  targets, skeleton and weights);
- `mhassets/x_system`: the MakeHuman system assets (skins, eyes, brows, lashes, the short hair, shoes);
- `mhassets/x_<pack>`: MakeHuman community asset packs, unpacked (files.makehumancommunity.org/asset_packs: hair02,
  glasses01, shirts01, shirts02, pants01, pants02).

Then:

```sh
cd tours/koupup/models/guests/blender
./all.sh doctorA doctorB architect          # specs.py → mhbuild.py → render.py (design sheet views)
blender -b $GUESTS_WORK/chars/doctorA.blend -P export_glb.py -- ../doctorA.glb   # and the others
blender -b -P interior.py -- <tex dir>/interior_raw.png    # the room on the architect's screen
python3 textures.py <tex dir>               # the notebooks' pages, the books, the laptop screens (Pillow)
blender -b -P props.py -- <tex dir> props.blend screenA.png screenB.png screenM.png
blender -b props.blend -P export_props.py -- ../props.glb
node tours/koupup/export.cjs                # the café, with them in it
```

Each person's look (age, face, eye colour, hair and its colour, clothes and their colours, height) is in
`blender/specs.py`.

## Credits

- MakeHuman's base mesh, targets, skeleton and weights (MPFB2, LICENSE.ASSETS.md) and its system assets (skins, eyes,
  eyebrows, eyelashes, the short hair, shoes; released as CC0 in September 2020): CC0.
- Scrubs top (`toigo_basic_tucked_t-shirt`, its neck cut to a V and dyed) and scrubs trousers (`toigo_wool_pants`,
  dyed): MRT (toigo), CC0.
- The architect's glasses (`spamrakuen_tbm_glasses_frames_01`): spamrakuen, CC0.
- DOCA's hair (`elvs_that_80s_babe_hair`), DOCB's hair (`elvs_hazel_hair`) and the architect's shirt
  (`elvs_male_shirt_untucked_bd1`): **Elvaerwyn, CC BY** (MakeHuman community asset packs).
- The architect's trousers (`mindfront_male_trousers_1`): **Mindfront (Sweden), CC BY 4.0**.
- The props, their textures and the room on the laptop's screen: made for KOUP in Blender (no outside assets).
