"""A room of the museum for two (#35), from the owner's Blender file to the web.

  <python with bpy> -I scripts/museum/room.py <room.blend> <1|2|...> <out folder> [samples]
  ONLY=floor in front of it: the floor alone, first. ONLY=Door: only the doors again, into the baked folder.

The designer's light, materials and look (Cycles, AgX) are baked: small faces keep their colour at each corner, the floor is
one picture taken from above, big plain walls one atlas. What nobody walking in the room can see is left out. Writes
NN.npz and pictures; pack.py makes the .glb and .webp files of `themes/museum-for-two/v1/assets/models/rooms`.
Scripts inside the .blend are never run.
"""
import json, os, random, sys, time
from math import cos as _cos, pi as _pi, sin as _sin
import bpy, bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ROOMS = {
    1: dict(
        floor=dict(size=(12.2, 11.9), px=1536, top=.03),
        floor_only=['Orange petals', 'Peach petals', 'Subfloor', 'Apricot limestone', 'Shell limestone'],
        drop=['Names ', 'Ticket threshold'],
        atlas=['S01_Court_Shell'], atlas_px=2048,
        tiles=['Orange-blossom wainscot', 'Glazed edging'],
        parts={'DoorL': 'S01_Court_DoorL', 'DoorR': 'S01_Court_DoorR'},
        named={'Water': ['Water mirror'], 'Jets': ['Water jets', 'Light glints'], 'Glass': ['laminated glass'],
               'Fan': ['Blood orange', 'Milk glass', 'Coral glass', 'Clementine']},
        beyond=['Stair wall', 'One marble flight', 'Nosing and rails'],
        long={'': .45, 'Cove': .3, 'Water mirror': .16, 'One marble': .4, 'Inset': .3, 'laminated glass': 2},
        thin={'Foliage': .34, 'Light glints': .2, 'Water jets': .16, 'White petals': .25, 'Stamens': .2, 'Sweet orange': .55, 'Sour orange': .55, 'Branches': .4,
              'Palm relief': .36, 'Pistils': .25, 'Pearl trim': .25, 'Carved shafts': .45, 'Carved petals': .5, 'Sunburst': .7, 'brass': .7, 'Lines': .6, 'Cobalt urns': .5, 'rails': .5},
        eyes=[(x, y, z) for x in (-5.2, -3.3, -1.7, 0, 1.7, 3.3, 5.2) for y in (-5.2, -2.4, 0, 2.4, 4.8) for z in (1.1, 2.1, 3.1)]
        + [(0, y, z) for y in (6.6, 8, 9.2) for z in (1.6, 2.4)],
    ),
    2: dict(
        floor=dict(size=(8.4, 6.3), px=1536, top=.03),
        floor_only=['Joint shadow', 'Bookmatched', 'Ebony banding', 'Brass stringing', 'Walk to the painting'],
        drop=['Editable portrait title', 'Replace this canvas'],
        atlas=[], tiles=['Raised velvet irises'],
        parts={'DoorL': 'S02_West_L', 'DoorR': 'S02_West_R', 'InL': 'S02_East_L', 'InR': 'S02_East_R'},
        named={'Lamps': ['Frosted strips'], 'South': ['South   /']},
        beyond=['Plaster return', 'Connecting landing', 'Inlaid line', 'Wainscot', 'Return trim', 'Landing lanterns'],
        long={'': .4, 'Raised velvet': .17, 'Fig plaster': .4, 'Mulberry': .14},
        thin={'Pearls and slips': .5, 'Laurel frieze': .85, 'Tacks': .4, 'Rods': .6, 'Lip and': .5, 'Gilt ribs': .5, 'Sconce details': .5, 'Iris': .7},
        eyes=[(x, y, z) for x in (-3.8, -2, 0, 2, 3.8) for y in (-2.9, -1.4, .2, 1.6) for z in (1, 1.8, 2.8)]
        + [(x, y, 1.6) for x in (-5, -6, -7, -8, 5, 6) for y in (-.4, .4)],
    ),
    3: dict(
        # The octagon and its two passages; the stair goes down beside them.
        floor=dict(size=(13.8, 9.8), px=2048, top=.03, low=-.03,
                   shape=[[(4.9, -2.03), (4.9, 2.03), (2.03, 4.9), (-2.03, 4.9), (-4.9, 2.03), (-4.9, -2.03), (-2.03, -4.9), (2.03, -4.9)],
                          [(-6.881, -1.1), (-4.85, -1.1), (-4.85, 1.1), (-6.881, 1.1)], [(4.85, -1.1), (6.8, -1.1), (6.8, 1.1), (4.85, 1.1)]]),
        floor_only=['Stone bed', 'Glass green inlay', 'Midnight lines', 'Spokes of marble', 'Sea glass facets', 'Milky white', 'Fine bronze stringing'],
        gone=['The visitors', 'Match ', 'Carving 0', 'Carving 2', 'Passport demonstration', 'Plinth title', 'Optional date', 'Guided path'],
        # The statue is the customer's own couple: here only for its shadow. The silk moves: `silk` below.
        drop=['Carving 1', 'S03_Marble_Drape', 'Silk border', 'Sliders'],
        atlas=['S03_Marble_Shell', 'Carved recess', 'Landing and well', 'Twenty four treads', 'Onyx • shadow course'], atlas_px=3072,
        tiles=[],
        parts={'DoorL': 'S03_Marble_DoorL', 'DoorR': 'S03_Marble_DoorR', 'Tassel': '03   /   Pull tassel'},
        pivots={'Cord': (1.597, -.658, 3.8685)},
        named={'Cord': ['Braided cord'], 'Lamps': ['Passage lanterns']},
        beyond=['Metal • thresholds', 'Landing edges', 'Balusters', 'Stair vault', 'Threshold markers'],
        long={'': .4, 'Moonstone': .13, 'Dedicatory': .14, 'Limestone': .5, 'Stair vault': .4, 'Skylight': .5},
        thin={'Rings and astragal': .2, 'Limestone •': .6, 'Reed capitals': .5, 'Tracing in bronze': .4, 'Etching': .4, 'Reeded onyx': .8, 'Carved limestone': .7, 'Bronze sun': .4,
              'Leaded divisions': .3, 'Meridians': .4, 'Highlights': .25, 'Cranes': .3, 'Sun disc': .4, 'Unveiling rail': .5, 'Suspension': .4, 'Metal •': .5, 'Lit corner': .6, 'Passage lanterns': .5, 'Folded pinions': .8},
        eyes=[(x, y, z) for x in (-4, -2.6, -1.3, 0, 1.3, 2.6, 4) for y in (-4, -2.6, 0, 2.6, 4) for z in (1.1, 2, 3.1) if 2 < (x * x + y * y) ** .5 < 4.6]
        + [(x, y, 1.6) for x in (-5, -6, -6.8, 5, 6) for y in (-.5, .5)] + [(-7.6, -.3, 1.2), (-8.2, -1, .9), (-8.2, -1.8, .7), (-7.4, -2.6, .3), (-6.4, -2.7, -.3)],
        clip={'Stair vault': ((-4.98, 0, 0), (-1, 0, 0)), 'Recessed rails': ((-6.87, 0, 0), (1, 0, 0))},
        silk=dict(centre=.255, x=130, y=30),
    ),
    4: dict(
        # The hall between two tunnels: in by the stairs' (left), out by the footprint gate (right).
        floor=dict(size=(20.4, 10.7), px=2560, top=.03, shape=[[(-8.95, -5.35), (8.95, -5.35), (8.95, 5.35), (-8.95, 5.35)]]
                   + [[(a, -3.25), (b, -3.25), (b, -.65), (a, -.65)] for a, b in ((-10.2, -8.95), (8.95, 10.2))]),
        floor_only=['Honed basalt', 'Polished slate', 'Walk edge inlay'],
        # The prints come up as the two walk (`prints` in engine/baked.ts): shapes of their own, their light not in the floor.
        raised=['Track light', 'Inlaid cast', 'Vestibule   /   Trail'], unseen=['Door L', 'Door R'],
        gone=['Passport demonstration', '04    /    Collection', '04   /   Collection', 'S04_Fossil_Names', 'S04_Fossil_Origin', 'S04_Fossil_Caption'],
        set={'04   /   Footprint and gate': dict(follow=0., read=1., stamp=0., open_gate=0.)},
        drop=[],
        atlas=['backlit resin', 'Relief   /', 'Rex island • 04', 'Vestibule   /   Passage'], atlas_px=3072,
        tiles=[],
        parts={'DoorL': 'S04_Fossil_DoorL', 'DoorR': 'S04_Fossil_DoorR'},
        named={'Prints': ['Track light', 'Vestibule   /   Trail'], 'Casts': ['Inlaid cast'], 'Plaque': ['Plaque   /'], 'South': ['South wall', 'South backing']},
        beyond=['Vestibule', 'Handoff'] + [f'.00{i}' for i in range(3, 9)],
        long={'': .45, 'S04_Fossil_Shell': 1.2, 'South backing': 1.2, 'Crown': .5, 'Hub': .06, 'Masonry': .3, 'Rex island': .3, 'Panel': .25, 'Resin': .2, 'Track light': 9, 'Trail': 9, 'Inlaid cast': 9, 'Fossil': .3},
        fans=['Hub'],
        thin={'Skull   /': .13, 'Mandible': .17, 'crowns': .5, 'Pelvic': .22, 'forty-two': .24, 'dorsal vertebrae': .6, 'cervical': .65, 'ribs and gastralia': .5,
              'femur': .4, 'scapula': .4, 'phalanges': .5, 'Growth ribs.00': .08, 'Growth ribs': .15, 'Matrix.00': .1, 'Matrix': .3, 'Mouth': .3, 'Rays': .45,
              'fern silhouettes': .4, 'Amber aperture': .25, 'Recess lip': .5, 'edge light': .5, 'Vestibule   /   Ribs': .7, 'Lanterns': .7, 'Strips': .7, 'Pins and trim': .4,
              'mounts and pins': .6, 'Brass collars': .4},
        eye=(1, -3, 1.7),
        eyes=[(x, y, z) for x in (-8, -4.5, -1, 2.4, 5, 8) for y in (-4, -2) for z in (1.3, 2.8, 4.6)]
        + [(s * x, y, z) for s in (-1, 1) for x, y, z in ((5.4, -1.2, 1.6), (7.4, -2.7, .7), (7.4, -1.2, 3.1), (7.9, -3.3, 1.6))]
        + [(-7.6, 1.6, 1.8), (6.6, 1.8, 1.8), (-5, -3.4, .45), (-1.5, -3.8, .45), (2.1, -4.1, .45), (5.6, -2.4, .45)] + [(x, -1.95, 1.7) for x in (-12, -10, 9.8, 11.5, 14)],
    ),
    5: dict(
        # The aisle, from the fossil tunnel (south, no wall) to the gate and its gallery (north).
        frame=1,
        floor=dict(size=(9.2, 17.4), px=2560, top=.045, shape=[[(-4.6, -8.7), (4.6, -8.7), (4.6, 6.7), (-4.6, 6.7)]]),
        floor_only=['Woven carpet'], unseen=['Portcullis', 'Longsword', 'Shield'], beyond_floor=True,
        gone=['Passport demonstration', 'S05_Initial'],
        drop=[],
        atlas=[], tiles=[],
        # Each knight bows from the waist; each half of the crest, sword and door moves on its own (engine/stage.ts).
        parts={'DoorL': 'S05_DoorL', 'DoorR': 'S05_DoorR', 'SwordL': 'S05_SwordL', 'SwordR': 'S05_SwordR', 'CrestL': 'S05_CrestL', 'CrestR': 'S05_CrestR'}
        | {f'Bow{j}{e}': f'Rank {j} {e} • cuirass' for j in (1, 2, 3, 4) for e in 'WE'} | {f'Blade{j}{e}': f'Sword {j} {e}' for j in (1, 2, 3, 4) for e in 'WE'},
        pivots={f'Bow{j + 1}{e}': (x, y, 1.541) for j, y in enumerate((-2.464, .022, 2.526, 5.161)) for e, x in (('W', -2.283), ('E', 2.283))},
        named={},
        beyond=['Gallery', 'Blue threshold'],
        long={'': .5, 'Masonry': .62, 'Shield': .2, 'Longsword': .25, 'Sunburst': .3, 'Lapis velvet': .4},
        cloth=['Flags and ribs • Lapis velvet'],
        front={'Crest': 3.8}, whole=['Shield L • Fire', 'Shield R • Fire'],
        fans=['Shield', 'Longsword'],
        thin={'Harness • Fire gilding': .42, 'Greaves • Fire gilding': .36, 'horsehair': .6, 'Harness • Burnished': .6, 'Portcullis L • Silk': .16, 'Portcullis R • Silk': .16, 'Rose • Opal': .2,
              'Flags and ribs • Silk': .5, 'Flags and ribs • Fire': .4, 'Flags and ribs • Lamp': .4, 'Sunburst rose • Opal': .2, 'Sunburst rose • Fire': .6, 'Sunburst rose • Blackened': .5, 'Masonry • Fire gilding': .8},
        eye=(0, -5, 1.7),
        eyes=[(x, y, z) for x in (-.9, .9) for y in (-8, -5, -2, 1, 4) for z in (1, 1.9)] + [(0, y, 2.6) for y in (-6.5, -1, 3.7)]
        + [(s * x, y, 1.7) for s in (-1, 1) for x, y in ((3.2, -4.3), (3.2, 1.2), (1.3, 5.3))] + [(0, y, 1.6) for y in (7.4, 9.5, 12)],
    ),
    6: dict(
        # The instrument room, from the knights' hall (south) to the gate and its two lit walls (north). Its light comes in three
        # layers (LAYER=0, 1, 2, each a run of its own): the room's own, and the two lights, white: the couple's colours are
        # laid on in the browser (`tinted` in engine/baked.ts).
        frame=146,
        floor=dict(size=(8.72, 21.4), px=3072, top=.035, shape=[[(-4.36, -6.2), (4.36, -6.2), (4.36, 4.2), (-4.36, 4.2)], [(-1.3, 4.2), (1.3, 4.2), (1.3, 10.7), (-1.3, 10.7)], [(-1.3, -9.6), (1.3, -9.6), (1.3, -6.2), (-1.3, -6.2)]]),
        floor_only=[], unseen=['Split gate'],
        gone=['Passport demonstration', 'S06_Glass', 'Corona', 'Binding arc', 'Pointer', 'Division', 'S06_Message'],
        drop=[], atlas=[], tiles=[],
        parts={'DoorL': 'S06_GateL', 'DoorR': 'S06_GateR'},
        named={}, beyond=[],
        long={'': .5, 'Dark envelope': .45, 'Pedestal': .16, 'Exciter': .3},
        thin={'Induction bank • Machined': .5, 'Induction bank • Circuit': .75, 'Meridian • Machined': .62, 'Meridian • Circuit': .7, 'Azimuth mosaic': .5, 'Pedestal • Champagne': .4, 'Pedestal • Machined': .7, 'Exciter • Lilac': .6},
        fans=['Pedestal'],
        eye=(0, -4.6, 1.7),
        eyes=[(x, y, z) for x in (-2.6, -1.2, 0, 1.2, 2.6) for y in (-5.4, -3.4, -1.7) for z in (.8, 1.7)] + [(s * x, y, z) for s in (-1, 1) for x, y in ((1.3, 0), (2.8, .6), (2.7, 2.4), (1, 2.2)) for z in (.7, 1.7)]
        + [(x, y, 1.6) for x in (-.6, .6) for y in (4.4, 6, 8)] + [(0, -7.5, 1.7), (0, 1.6, 2.6), (0, -.9, .8), (.5, -.9, 1.5), (-.5, -.9, 1.5)],
    ),
    7: dict(
        # Woven Lights: pleated silk round a mirror floor, from the globe's two lit walls (south) to the curtain of beads and its
        # mirrored walk (north). In three layers like room 6. The woven threads light the room but are drawn in the browser.
        frame=163,
        floor=dict(size=(9.4, 23.6), px=3072, top=.001, slab=True, shape=[[(-4.7, -6.6), (4.7, -6.6), (4.7, 4.2), (-4.7, 4.2)], [(-1.45, 4.2), (1.45, 4.2), (1.45, 11.75), (-1.45, 11.75)], [(-1.3, -9.7), (1.3, -9.7), (1.3, -6.6), (-1.3, -6.6)]]),
        floor_only=[], unseen=['Beaded light'], lit=['S07_Thread'], above=['Flower pools'],
        gone=['Passport demonstration', 'Stardust', 'S07_Inscription', 'Inscription ornaments'],
        drop=[], atlas=[], tiles=[],
        parts={'DoorL': 'S07_VeilL', 'DoorR': 'S07_VeilR'},
        named={}, beyond=[],
        long={'': .5, 'Pleated silk • Moir': .42},
        thin={'teardrops • Champagne': .3, 'teardrops • Core': .4, 'teardrops • Mono': .5, 'teardrops • ': .62, 'Flower pools • Opal': .4, 'Flower pools • Blush': .4, 'Flower pools • Porcelain': .4,
              'curtain • Opal': .5, 'curtain • Lilac': .5, 'curtain • Rippled': .5, 'walkway • Champagne': .3, 'walkway • Core': .4, 'walkway • Porcelain': .7},
        fans=[],
        eye=(0, -4.6, 1.7),
        eyes=[(x, y, z) for x in (-1.8, -.7, .7, 1.8) for y in (-5.4, -3.4, -1.4, .8, 2.6) for z in (.8, 1.7)] + [(0, -6, 2.05), (0, -5.1, 4.3), (0, -1.4, 5.6), (0, -3.4, 2.6)]
        + [(x, y, 1.6) for x in (-.6, .6) for y in (4.9, 6.5, 8.5, 10)] + [(0, -7.8, 1.7), (0, 3.4, 1.5)],
    ),
    8: dict(
        # The archive: from Room 07's walk (south) round the writing desk to the brass lift (north), which rises 3.85 m past the
        # shaft's painted dusk to the first stars. The letter itself is drawn in the browser, never the sample's words.
        frame=1,
        floor=dict(size=(8.8, 17), px=2560, top=.03, slab=True, shape=[[(-4.2, -7), (4.2, -7), (4.2, 3.9), (-4.2, 3.9)], [(-1.3, -8.5), (1.3, -8.5), (1.3, -7), (-1.3, -7)]]),
        floor_only=['Parquet and runner'], unseen=['Lift doors', 'Brass car', 'Car lanterns'], raised=['Brass car'],
        gone=['Passport demonstration', 'S08_Line', 'Stationery', 'S08_Route'],
        drop=[], atlas=[], tiles=[],
        parts={'DoorL': 'S08_DoorL', 'DoorR': 'S08_DoorR', 'Lift': 'S08_Lift', 'Lid': 'S08_Glass', 'Envelope': 'S08_Envelope', 'Flap': 'S08_Flap', 'Wax': 'S08_Wax'},
        pivots={'Glass': (0, .362, 1.05)},
        named={'Glass': ['Pane']}, beyond=[], alone=['Envelope', 'Gilt folds', 'Heart in wax', 'Hinged display', 'Pane'],
        long={'': .5, 'Damask': .22, 'Partners desk': .07, 'Envelope': .03, 'Gilt folds': .03, 'Pane': .2, 'Brass car': .12, 'Shaft at dusk': .3, 'First stars • Blue': .3},
        thin={'Cabinets and fanlights • Old gold': .42, 'Cabinets and fanlights • Opal': .5, 'Partners desk • Old gold': .45, 'Partners desk • Gilt': .3, 'Shaft at dusk • Opal': .3},
        eye=(0, -4.6, 1.7),
        eyes=[(x, y, z) for x in (-2.6, -1.2, 0, 1.2, 2.6) for y in (-6.2, -4, -1.9) for z in (.9, 1.7, 2.7)] + [(s * x, y, z) for s in (-1, 1) for x, y in ((2.2, 0), (2, 1.6), (.8, 2.8)) for z in (.9, 1.8)]
        + [(0, -1, 2.6), (0, -.6, 2.3), (.7, -1.3, 1.9), (-.7, -1.3, 1.9)] + [(x, y, z) for x in (-.7, 0, .7) for y in (4.2, 5) for z in (1.5, 3, 4.4, 5.5)] + [(0, -8, 1.7)],
    ),
    9: dict(
        # The theater of future memories: from the lift (south) to the brass circle before three little stages, then by the star
        # doors (east) down the star walk. A stage whose dream is empty goes and the others close up, so the room is lit without
        # them (`apart`), and each stage by itself: its frame, its little world, what moves in it and its curtain.
        frame=1,
        floor=dict(size=(22.6, 16), px=3072, top=.03, slab=True, shape=[[(-5, -8), (5, -8), (5, 4), (-5, 4)], [(5, -2.75), (11.3, -2.75), (11.3, .2), (5, .2)]]),
        floor_only=['Inlaid tides'], unseen=['Star doors', 'Post •', 'Proscenium', 'Little world', 'Sea •', 'Sailboat', 'Wag', 'Window light', 'Curtain •'],
        gone=['Passport demonstration', 'S09_Route'],
        drop=[], atlas=[], tiles=[],
        parts={'DoorL': 'S09_DoorL', 'DoorR': 'S09_DoorR', 'Boat': 'S09_Boat', 'Tail': 'S09_Tail', 'Window': 'S09_Window'}
        | {f'{k}{i}': f'S09_{k}{i}' for k in ('Frame', 'World', 'Curtain') for i in (1, 2, 3)},
        named={'Posts': ['Post •']}, beyond=['Star walk'], alone=['Curtain •'], apart=['Posts', 'Frame', 'World', 'Boat', 'Tail', 'Window', 'Curtain'],
        long={'': .45, 'Curtain': .11, 'world • Bluebird': .08, 'world • Peony': .08, 'Sea • Bluebird': .08, 'Little world': .2, 'Proscenium': .25, 'Star walk': .4, 'Star walk • Honey': 9, 'Star walk • Moon': 1, 'Pearl': 9, 'South': .3},
        thin={'Window light': 1, 'Honey bulbs': .3, 'mobiles • Pearl': .4, 'mobiles • Satin brass': .6, 'Orange': .16, 'Lime': .5, 'Leaves': .6, 'world • Pearl': .4, 'Sea •': .4, 'mobiles • Mint': .6, 'mobiles • Alabaster': .6},
        eye=(0, -4.6, 1.7),
        eyes=[(x, y, z) for x in (-4, -2, 0, 2, 4) for y in (-7, -4.6, -2.4, -.6) for z in (.8, 1.7, 2.8)] + [(s * x, .4, z) for s in (-1, 1) for x in (1.4, 4.2) for z in (1, 2)]
        + [(x, -.8, z) for x in (-2.87, -1.4, 0, 1.4, 2.87) for z in (1.6, 2.3)] + [(x, -1.27 + y, z) for x in (5.2, 7, 9, 10.8) for y in (-.7, .7) for z in (.8, 1.7, 2.6)],
    ),
    10: dict(
        # The planetarium: from the star walk (south, a portal of our own) round the recliner under the dome, then through two
        # sliding shutters to the moonlit terrace (north). The swans, their gold wire and the words are drawn in the browser.
        frame=1,
        floor=dict(size=(12.4, 22.4), px=3072, top=.045, slab=True, shape=[[(5.62 * _cos(i * _pi / 24), 5.62 * _sin(i * _pi / 24)) for i in range(48)], [(-1.95, 5.2), (1.95, 5.2), (1.95, 11), (-1.95, 11)], [(-1.2, -8.7), (1.2, -8.7), (1.2, -5.3), (-1.2, -5.3)]]),
        floor_only=['Astrolabe floor'], unseen=['Sliding shutters'], kept=['terrace • Lake', 'terrace • Moonstone', 'terrace • Opal'],
        gone=['Passport demonstration', 'S10_Route', 'S10_Text', 'Facets', 'Star wire', 'Gold dust'],
        drop=[], atlas=['Cobalt hemisphere • Dust lanes'], atlas_px=2560, tiles=[], bevel=['Twin recliner'],
        parts={'DoorL': 'S10_DoorL', 'DoorR': 'S10_DoorR'},
        named={'Water': ['terrace • Lake']}, beyond=['Moon terrace'],
        long={'': .5, 'Twin recliner': .16, 'terrace • Lake': 1.1, 'terrace • Dust': 1.6, 'Cobalt hemisphere • Dust': 9, 'stars': 9, 'Opal': 1},
        thin={'hemisphere • Brushed': .4, 'lapis • Brushed': .7, 'lapis • Opal': .5, 'shutters • Brushed': .5, 'terrace • Opal': .5, 'terrace • Solar': .5},
        eye=(0, -4.6, 1.7), eye_beyond=(0, 5.6, 1.6),
        eyes=[(r * _sin(a * _pi / 4), r * _cos(a * _pi / 4), z) for r in (1.9, 4.3) for a in range(8) for z in (.9, 1.8)] + [(0, 0, 1.6), (0, -2.65, 1.6), (.12, -4.56, 1.43), (-.41, .55, 2.15), (-1.29, -2.52, 1.3), (0, -1, 1.1), (0, -7.6, 1.7)]
        + [(x, y, 1.6) for x in (-.8, .8) for y in (5.8, 7.4, 9.6)],
    ),
    11: dict(
        # The garden at night: from the hedge (south, our own) between the two streams, under the wisteria, through the iron gate and
        # the flower arcade to the dance hall's doors (north). Lit twice: its lanterns dark, and all of them burning (LIT=1);
        # the browser lets the light run along the path (`lit` in engine/baked.ts).
        frame=72, twice=['Honey'], core='Lantern core',
        floor=dict(size=(7, 18.4), px=2560, top=.02, slab=True, shape=[[(-3.42, -7), (3.42, -7), (3.42, 9), (-3.42, 9)]]),
        floor_only=[], unseen=['Garden gate'],
        gone=['Passport demonstration', 'S11_Route', 'Firefly •', 'Fireflies'],
        drop=[], atlas=[], tiles=[],
        parts={'DoorL': 'S11_GateL', 'DoorR': 'S11_GateR'},
        named={'Lamps': ['Light • Lantern core']}, beyond=[],
        long={'': .5, 'Mulberry': 2, 'Silk window': 1, 'Honey limestone': .4},
        thin={'gate • Antique brass': .28, 'limestone • Forest iron': .4, 'limestone • Silk window': .4, 'limestone • Antique': .6, 'garden • Silk window': .4, 'racemes • Wisteria': .5, 'Trailing wisteria • Wisteria': .5},
        eye=(0, -4.8, 1.6),
        eyes=[(x, y, z) for x in (-1, 0, 1) for y in (-6.6, -4.6, -2.6, -.8, 1, 2.6) for z in (.9, 1.8)] + [(s * 1.7, -3.9, 1) for s in (-1, 1)] + [(x, y, z) for x in (-.6, .6) for y in (4, 5.6, 7.6) for z in (1, 1.8)],
    ),
    12: dict(
        # The dance hall, one of three (its .blend: govend, chobi or waltz): from the garden's doors (south, our own) to the round
        # floor under the chandeliers. The stage curtain is drawn aside for the dance, so the hall is lit without it and it by
        # itself (`apart`); the far curtain parts on the mirrored walk (north), whose two mirrors are the browser's.
        frame=1,
        floor=dict(size=(9.8, 17), px=3072, top=.03, slab=True, shape=[[(-4.75, -5.5), (4.75, -5.5), (4.75, 3.5), (-4.75, 3.5)], [(-1.36, 3.5), (1.36, 3.5), (1.36, 8.42), (-1.36, 8.42)]]),
        floor_only=['Basket weave'], unseen=['Exit velvet', 'Stage velvet'],
        gone=['Passport demonstration', 'S12_Route', 'Silk •'],
        drop=['Gilded bays and mirrors • Mirror', 'Passage • Mirror'], atlas=[], tiles=[],
        parts={'DoorL': 'Exit-1', 'DoorR': 'Exit1', 'StageL': 'Stage-1', 'StageR': 'Stage1'},
        named={}, beyond=['Passage'], apart=['Stage'],
        long={'': .45, 'velvet': .5, 'Silk damask': .32, 'Lacquer': .4, 'Passage': .5, 'crystal': 9},
        thin={'Stage velvet • Pleated': .5, 'Stage velvet • Fluted': .3, 'Exit velvet • Pleated': .35, 'Exit velvet • Fluted': .3, 'tiers • Warm': .6, 'tiers • Fluted': .5, 'Passage • Warm': .5},
        eye=(0, -4.6, 1.7), eye_beyond=(0, 3.4, 1.6),
        eyes=[(x, y, z) for x in (-3.8, -1.9, 0, 1.9, 3.8) for y in (-5, -3.4, -1.4, .6, 2.2) for z in (.5, 1.7, 2.8)] + [(x, y, z) for x in (-.8, 0, .8) for y in (3.6, 4.4, 5.6, 7) for z in (1, 1.7)],
    ),
    13: dict(
        # The souvenir boutique: from the dance hall's doors (south, our own) between the counters to the walnut stand, and north
        # by the sliding doors onto the glass bridge over the fountain. The stand is on the giver's side, whoever that is: a part
        # of its own (`apart`), its shadow drawn in the browser. The gift and its tray are the browser's too.
        frame=1,
        floor=dict(size=(8.2, 17.6), px=3072, top=.03, slab=True, shape=[[(-3.76, -4.75), (3.76, -4.75), (3.76, 3.33), (-3.76, 3.33)], [(-1.026, 3.33), (1.026, 3.33), (1.026, 8.8), (-1.026, 8.8)]]),
        floor_only=['Bridge • Bridge glass', 'Bridge slats'], unseen=['Stand •', 'Pocket door'],
        gone=['Passport demonstration', 'S13_Route'],
        drop=[], atlas=[], tiles=[],
        parts={'DoorL': 'Door-1', 'DoorR': 'Door1'},
        named={'Stand': ['Stand •'], 'Jets': ['Bridge • Jet'], 'Water': ['Bridge • Azure glass']}, pivots={'Stand': (-.427, -.557, 0)},
        beyond=['Bridge'], beyond_floor=True, apart=['Stand'],
        long={'': .45, 'Midnight': 3, 'Azure glass': .7, 'Printed linen': .35, 'Gift_': 9, 'Plinths': .035},
        thin={'Gift_': .6, 'Sweetshop • Champagne': .55, 'Sweetshop • Porcelain': .5, 'Bridge • Opaline': .4, 'Bridge • Champagne': .6, 'Sweetshop • Opaline': .6},
        eye=(0, -4.2, 1.6), eye_beyond=(0, 3.4, 1.6),
        eyes=[(x, y, z) for x in (-1.1, 0, 1.1) for y in (-4.3, -3.4, -2.3, -1, .4, 1.8, 2.7) for z in (.6, 1.5, 2.6)] + [(x, y, z) for x in (-2.6, 2.6) for y in (-3.2, -2.2) for z in (.8, 1.7)] + [(x, y, z) for x in (-.8, 0, .8) for y in (3.5, 4.4, 5.8) for z in (.7, 1.7)],
    ),
    14: dict(
        # The last photograph: the glass bridge over room 1's court, at night. The court's floor is 6.22 m down (`ground`), seen
        # through the glass; the fountains move in the browser. In under the copper arch (north), the camera south of them.
        frame=1,
        floor=dict(size=(12.2, 11.9), px=1536, ground=-6.221, top=.03),
        floor_only=['Orange petals', 'Peach petals', 'Subfloor', 'Apricot limestone', 'Shell limestone'],
        gone=['Passport demonstration', 'Gift', 'Recipient', 'S14_Route', 'Names ', 'One marble flight', 'Nosing and rails'],
        drop=[], atlas=['S01_Court_Shell'], atlas_px=2048,
        tiles=['Orange-blossom wainscot', 'Glazed edging'],
        parts={}, named={'Water': ['Water mirror'], 'Jets': ['Water jets', 'Light glints'], 'Glass': ['laminated glass']},
        beyond=[], whole=['• Starlight'],
        long={'': .6, 'Cove': .4, 'Water mirror': .16, 'laminated glass': 2, 'side boards': .4, 'thin bronze': .4, 'Twilight': 1.2, 'halo and stars': .5, 'Inset': .4},
        thin={'Foliage': .07, 'Light glints': .06, 'Water jets': .06, 'White petals': .05, 'Stamens': .08, 'Sweet orange': .25, 'Sour orange': .25, 'Branches': .16, 'Palm relief': .2, 'Pistils': .15, 'Pearl trim': .15,
              'Carved shafts': .25, 'Carved petals': .3, 'Sunburst': .4, 'architectural brass': .3, 'Cobalt urns': .3, 'Cut stone': .4, 'Peach inlay': .5, 'Cast brass': .5, 'Lines': .4, '• Opaline': .35, '• Starlight': .14, '• Satin': .5},
        eye=(0, -3.4, 1.6),
        eyes=[(x, y, z) for x in (-.85, 0, .85) for y in (-5.6, -3.4, -1.5, .4, 2.4, 4.4, 6.2) for z in (1.2, 1.8, 2.8)] + [(s * x, y, 1.7) for s in (-1, 1) for x, y in ((2.4, 1.3), (2.75, 0), (2, -1.9), (.8, -2.7))],
    ),
}

blend, number, out = sys.argv[-4:-1] if sys.argv[-1].isdigit() and sys.argv[-2].count('/') else sys.argv[-3:]
samples = int(sys.argv[-1]) if sys.argv[-1].isdigit() and sys.argv[-2].count('/') else 256
number = int(number)
cfg = ROOMS[number]
os.makedirs(out, exist_ok=True)
started = time.time()
say = lambda *a: print(f'{time.time() - started:6.1f}s', *a, flush=True)
bpy.ops.wm.open_mainfile(filepath=blend, use_scripts=False, load_ui=False)
sc = bpy.context.scene
random.seed(4)
hit = lambda name, keys: any(k in name for k in keys)

# The couple stands wherever the guest leads them: never baked in.
for o in list(sc.objects):
    if any(m.type == 'ARMATURE' for m in o.modifiers) or 'folded lap' in o.name or o.type == 'ARMATURE':
        bpy.data.objects.remove(o, do_unlink=True)
for o in list(sc.objects):
    if hit(o.name, cfg.get('gone', [])): bpy.data.objects.remove(o, do_unlink=True)
if 'frame' in cfg: sc.frame_set(cfg['frame'])
# The designer's own controls, and what they drive.
for name, values in cfg.get('set', {}).items():
    o = bpy.data.objects[name]
    o.animation_data_clear()
    for k, v in values.items(): o[k] = v
    o.update_tag()
bpy.context.view_layer.update()
# A room with lights that come on is lit twice: without them, and with all of them.
burning = os.environ.get('LIT') == '1'
if cfg.get('twice') and not burning:
    for o in sc.objects:
        if o.type == 'LIGHT' and hit(o.name, cfg['twice']):
            o.data.animation_data_clear()
            o.data.energy = 0
    q = bpy.data.materials[cfg['core']].node_tree.nodes['Principled BSDF']
    q.inputs['Emission Strength'].default_value = .02
    q.inputs['Base Color'].default_value = (.12, .05, .02, 1)
sc.render.use_compositing = False
sc.render.use_simplify = False
cy = sc.cycles
cy.device = 'CPU'
cy.use_adaptive_sampling = False
cy.max_bounces = 5
cy.diffuse_bounces = 4
cy.glossy_bounces = 3
cy.sample_clamp_indirect = 3
layer = os.environ.get('LAYER', '')
if layer:
    # Only the lamps and lit pieces of that layer; the couple's two as white light.
    layer = int(layer)
    first_, second = [tuple(round(x, 2) for x in bpy.data.materials[f'Circuit {i}'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3]) for i in (0, 1)]
    for l in bpy.data.lights:
        l.animation_data_clear()
        c = tuple(round(x, 2) for x in l.color)
        its = 1 if c == first_ else 2 if c == second else 0
        if its != layer: l.energy = 0
        elif its: l.color = (1, 1, 1)
    for m in bpy.data.materials:
        q = m.node_tree and m.node_tree.nodes.get('Principled BSDF')
        if not q: continue
        its = 1 if m.name in ('Circuit 0', 'Plasma 0', 'Thread 0') else 2 if m.name in ('Circuit 1', 'Plasma 1', 'Thread 1') else 0
        if its:
            q.inputs['Base Color'].default_value = (.2, .2, .2, 1)
            q.inputs['Emission Color'].default_value = (1, 1, 1, 1)
        if its != layer: q.inputs['Emission Strength'].default_value = 0
    if layer:
        for n in sc.world.node_tree.nodes:
            if n.type == 'BACKGROUND': n.inputs['Strength'].default_value = 0
# What lights the room but is drawn in the browser: never seen, nor mirrored.
for o in sc.objects:
    if hit(o.name, cfg.get('lit', [])): o.visible_camera = o.visible_glossy = False
say('open', len(sc.objects))

def picture(cam, w, h, path, n=160):
    sc.camera = cam
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    cy.samples, cy.use_denoising = n, True
    sc.render.image_settings.file_format = 'OPEN_EXR' if path.endswith('exr') else 'PNG'
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)

if number == 1:
    # The stair's own walls: the design ends at its rails.
    from math import cos, pi, sin
    for r in (5.12, 8.36):
        at = [(6.747 + r * cos(pi + .02 - i * .042), 6.285 + r * sin(pi + .02 - i * .042)) for i in range(15)]
        me = bpy.data.meshes.new('Stair wall')
        me.from_pydata([(x, y, z) for x, y in at for z in (-.05, 1.2, 2.5, 4.4)], [], [(i * 4 + k, i * 4 + 4 + k, i * 4 + 5 + k, i * 4 + 1 + k) for i in range(14) for k in range(3)])
        me.materials.append(bpy.data.materials['Seville plaster   /   recessed clay'])
        sc.collection.objects.link(bpy.data.objects.new('Stair wall', me))
    l = bpy.data.lights.new('Stair sky', 'AREA')
    l.energy, l.size, l.color = 130, 2.6, (1, .86, .68)
    o = bpy.data.objects.new('Stair sky', l)
    o.location = (1.2, 9, 5.5)
    sc.collection.objects.link(o)

if number == 8:
    # The case's pane is seen through: a part of its own beside its gilt frame, on the same hinge.
    o = next(o for o in sc.objects if o.name.startswith('Hinged display') and o.data.materials[0].name == 'Glass')
    w = o.matrix_world.copy()
    o.parent, o.name = None, 'Pane'
    o.matrix_world = w
    # The room's ceiling runs on over the shaft: it ends before it, so that the lift can rise.
    o = next(o for o in sc.objects if o.name.startswith('Cabinets and fanlights') and o.data.materials[0].name == 'Espresso')
    for v in o.data.vertices:
        p = o.matrix_world @ v.co
        if p.z > 5.4 and p.y > 3.95: v.co = o.matrix_world.inverted() @ Vector((p.x, 3.95, p.z))
    # The wall's 240 rings are thinner than a line: flat ones in their place, and the stars as they are.
    o = next(o for o in sc.objects if o.name.startswith('Cabinets and fanlights') and o.data.materials[0].name == 'Brocade')
    bm = bmesh.new()
    bm.from_mesh(o.data)
    left, rings, away = set(bm.verts), [], []
    while left:
        todo, isle = [left.pop()], []
        while todo:
            v = todo.pop()
            isle.append(v)
            for e in v.link_edges:
                n = e.other_vert(v)
                if n in left:
                    left.remove(n)
                    todo.append(n)
        lo, hi = [Vector([g(v.co[i] for v in isle) for i in range(3)]) for g in (min, max)]
        if hi.x - lo.x > .2:
            away += isle
            rings.append((lo + hi) / 2)
    bmesh.ops.delete(bm, geom=away, context='VERTS')
    from math import cos, pi, sin
    for c in rings:
        vs = [[bm.verts.new((c.x + r * cos(i * pi / 14), 3.962, c.z + r * sin(i * pi / 14))) for i in range(28)] for r in (.107, .117)]
        for i in range(28): bm.faces.new((vs[0][i], vs[0][(i + 1) % 28], vs[1][(i + 1) % 28], vs[1][i]))
    bm.to_mesh(o.data)
    bm.free()
    say('rings', len(rings), len(o.data.polygons))
    me = bpy.data.meshes.new('Entrance floor')
    me.from_pydata([(-1.3, -8.55, 0), (1.3, -8.55, 0), (1.3, -7, 0), (-1.3, -7, 0)], [], [(0, 1, 2, 3)])
    me.materials.append(bpy.data.materials['Espresso'])
    sc.collection.objects.link(bpy.data.objects.new('Entrance floor', me))

if number == 9:
    # What a stage holds is a part of its own: the customer's photo may take its place.
    for i in (1, 2, 3):
        frame = bpy.data.objects[f'S09_Frame{i}']
        world = bpy.data.objects.new(f'S09_World{i}', None)
        sc.collection.objects.link(world)
        world.matrix_world = frame.matrix_world.copy()
        for o in list(frame.children):
            if o.name.startswith(('Little world', 'Sea')):
                w = o.matrix_world.copy()
                o.parent = world
                o.matrix_parent_inverse.identity()
                bpy.context.view_layer.update()
                o.matrix_world = w
    # The curtains hang in the render, shut, and the cottage's window is lit (the designer's film shows and hides them).
    for o in sc.objects:
        if o.name.startswith(('Curtain •', 'Window light')):
            o.animation_data_clear()
            o.hide_render = o.hide_viewport = False
            if o.data.shape_keys: o.shape_key_clear()
    # Each stage its own footlight, before its middle.
    for i, o in enumerate(sorted((o for o in sc.objects if o.type == 'LIGHT' and o.name.startswith('Footlight')), key=lambda o: o.name)):
        o.animation_data_clear()
        o.location.x = (i - 1) * 2.87
        # The cottage as dim as the designer has it.
        if not i: o.data.energy *= .4
    def isles(bm):
        left = set(bm.faces)
        while left:
            todo, isle = [left.pop()], []
            while todo:
                q = todo.pop()
                isle.append(q)
                for v in q.verts:
                    for n in v.link_faces:
                        if n in left:
                            left.remove(n)
                            todo.append(n)
            yield isle
    for o in [o for o in sc.objects if o.type == 'MESH']:
        # The posts between the stages: two stages alone stand where they are, so they are a part of their own.
        posts = o.name.startswith('Fluting and cloud mobiles')
        if not posts and not o.name.startswith(('Little world', 'Sea •')): continue
        bm = bmesh.new()
        bm.from_mesh(o.data)
        theirs = []
        for isle in isles(bm):
            vs = {v for q in isle for v in q.verts}
            lo, hi = [Vector([f_(v.co[k] for v in vs) for k in range(3)]) for f_ in (min, max)]
            if posts:
                at = o.matrix_world @ ((lo + hi) / 2)
                if abs(abs(at.x) - 1.435) < .02 and 2.25 < at.y < 2.4 and max(hi.x - lo.x, hi.y - lo.y) < .25: theirs += isle
            elif len(vs) == 8 and abs(hi.x - lo.x - 2.211) < .01 and abs(hi.z - lo.z - 1.29) < .01:
                # The lower half of the painted sky, a hair before the upper one: they cut through each other.
                for v in vs: v.co.y -= .03
        if theirs:
            theirs = {q.index for q in theirs}
            post = o.copy()
            post.data = o.data.copy()
            post.name = o.name.replace('Fluting and cloud mobiles', 'Post')
            sc.collection.objects.link(post)
            for x, keep in ((post, True), (o, False)):
                b2 = bmesh.new()
                b2.from_mesh(x.data)
                bmesh.ops.delete(b2, geom=[q for q in b2.faces if (q.index in theirs) != keep], context='FACES')
                b2.to_mesh(x.data)
                b2.free()
            say('posts', post.name, len(theirs))
        elif not posts: bm.to_mesh(o.data)
        bm.free()
    # A lamp over the lift, whose wall is ours: the design's light ends before it.
    l = bpy.data.lights.new('Lift lamp', 'AREA')
    l.energy, l.size, l.color = 70, 1.6, (1, .84, .62)
    o = bpy.data.objects.new('Lift lamp', l)
    sc.collection.objects.link(o)
    o.location = (0, -5.7, 4.4)
    o.rotation_euler = (-.75, 0, 0)
    bpy.context.view_layer.update()

def quad(name, material, x0, x1, y0, y1, z):
    me = bpy.data.meshes.new(name)
    me.from_pydata([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [], [(0, 1, 2, 3)])
    me.materials.append(bpy.data.materials[material])
    sc.collection.objects.link(bpy.data.objects.new(name, me))
if number == 10:
    quad('Entrance floor', 'Night enamel', -1.3, 1.3, -8.7, -5.5, 0)
    # The way in from the star walk: the dome and its rails open for it (the design's own opening is lower than they are tall).
    for o in sc.objects:
        if o.type != 'MESH' or not o.name.startswith(('Cobalt hemisphere', 'Fluted lapis')): continue
        bm = bmesh.new()
        bm.from_mesh(o.data)
        w = o.matrix_world
        away = [q for q in bm.faces if (c := w @ q.calc_center_median()).y < -5 and abs(c.x) < (1.45 if 'Dust' in o.name else 1.72) and c.z < (2.8 if 'Dust' in o.name else 3.02)]
        bmesh.ops.delete(bm, geom=away, context='FACES')
        bm.to_mesh(o.data)
        bm.free()
    l = bpy.data.lights.new('Portal lamp', 'AREA')
    l.energy, l.size, l.color = 60, 1, (.45, .6, 1)
    o = bpy.data.objects.new('Portal lamp', l)
    o.location = (0, -7, 2.6)
    sc.collection.objects.link(o)

if number == 12:
    # The two curtains by their own names; the walk behind the far one apart from the hall.
    for o in sc.objects:
        if o.type == 'MESH' and o.parent and o.parent.name.startswith(('Exit', 'Stage')): o.name = o.name.replace('Velvet •', f'{o.parent.name[:-1].rstrip("-")} velvet •')
    for o in [o for o in sc.objects if o.name.startswith('Gilded bays')]:
        far_ = o.copy()
        far_.data = o.data.copy()
        far_.name = o.name.replace('Gilded bays and mirrors', 'Passage')
        sc.collection.objects.link(far_)
        for x, keep in ((far_, True), (o, False)):
            bm = bmesh.new()
            bm.from_mesh(x.data)
            left, away = set(bm.verts), []
            while left:
                todo, isle = [left.pop()], []
                while todo:
                    v = todo.pop()
                    isle.append(v)
                    for e in v.link_edges:
                        n = e.other_vert(v)
                        if n in left:
                            left.remove(n)
                            todo.append(n)
                if (min((x.matrix_world @ v.co).y for v in isle) > 3.49) != keep: away += isle
            bmesh.ops.delete(bm, geom=away, context='VERTS')
            bm.to_mesh(x.data)
            bm.free()
    # The doors' wall, ours, is in the dark: the design's light ends before it.
    l = bpy.data.lights.new('Door lamp', 'AREA')
    l.energy, l.size, l.color = 130, 4, (1, .86, .66)
    o = bpy.data.objects.new('Door lamp', l)
    o.location, o.rotation_euler = (0, -3.4, 4.4), (-.7, 0, 0)
    sc.collection.objects.link(o)
    bpy.context.view_layer.update()

def split(o, test, name):
    """The loose shapes of an object that pass (their corners in the room), as an object of its own; the rest stays."""
    new = o.copy()
    new.data = o.data.copy()
    new.name = name
    sc.collection.objects.link(new)
    for x, keep in ((new, True), (o, False)):
        bm = bmesh.new()
        bm.from_mesh(x.data)
        left, away = set(bm.verts), []
        while left:
            todo, isle = [left.pop()], []
            while todo:
                v = todo.pop()
                isle.append(v)
                for e in v.link_edges:
                    n = e.other_vert(v)
                    if n in left:
                        left.remove(n)
                        todo.append(n)
            if bool(test([x.matrix_world @ v.co for v in isle])) != keep: away += isle
        bmesh.ops.delete(bm, geom=away, context='VERTS')
        bm.to_mesh(x.data)
        bm.free()
    return new
if number == 13:
    from math import pi
    from mathutils import Matrix
    # The gift on its tray is drawn in the browser: the chosen one, with the guest's name.
    for o in [o for o in sc.objects if o.parent and o.parent.name.startswith('Gift • handoff')]: bpy.data.objects.remove(o, do_unlink=True)
    for o in [o for o in sc.objects if o.name.startswith('Sweetshop')]:
        split(o, lambda P: all((v.x + .427) ** 2 + (v.y + .557) ** 2 < .36 ** 2 for v in P) and max(v.z for v in P) > .02, o.name.replace('Sweetshop', 'Stand'))
    split(bpy.data.objects['Bridge • Champagne brass'], lambda P: max(v.z for v in P) < .01 and min(v.z for v in P) > -.1, 'Bridge slats')
    # The doors slide into the wall, behind the shelves.
    for k_ in ('Door-1', 'Door1'): bpy.data.objects[k_].location.y = 3.28
    bpy.context.view_layer.update()
    # The south wall, open in the design: its own north wall turned round (shelves, awning, arch), the doors in it shut.
    turn = Matrix.Translation((0, -1.4, 0)) @ Matrix.Rotation(pi, 4, 'Z')
    for o in [o for o in sc.objects if o.type == 'MESH' and o.name.startswith(('Sweetshop', 'Pocket door', 'Gift_')) and not o.hide_render]:
        if o.name.startswith('Sweetshop'):
            keep = split(o, lambda P: min(v.y for v in P) > 2 and max(v.z for v in P) > .05, 'North')
            new = keep.copy()
        elif o.name.startswith('Pocket') or o.location.y > 2.5: new = o.copy()
        else: continue
        w = o.matrix_world.copy()
        new.name = 'South • ' + o.name
        sc.collection.objects.link(new)
        new.parent = None
        new.matrix_world = turn @ w
        if o.name.startswith('Sweetshop'): keep.name = o.name.replace('Sweetshop', 'Sweetshop • North')
    # The wall round the doors is seen from the bridge, with the doors open; the round plinths darken only at their foot.
    bpy.data.objects['Sweetshop • North • Printed linen'].name = 'Bridge wall • Printed linen'
    split(bpy.data.objects['Sweetshop • Porcelain'], lambda P: max(v.z for v in P) < 1.01 and min(v.z for v in P) > .9 and all(1.4 < abs(v.x) < 1.95 for v in P), 'Plinths • Porcelain')
    boxes_ = lambda n_, m_, all_: [quad3(n_, m_, *b_) for b_ in all_]
    def quad3(n_, m_, x_, y_, z_):
        me = bpy.data.meshes.new(n_)
        vs = [(x, y, z) for x in x_ for y in y_ for z in z_]
        me.from_pydata(vs, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
        me.materials.append(bpy.data.materials[m_])
        sc.collection.objects.link(bpy.data.objects.new(f'{n_} • {m_}', me))
    boxes_('South end', 'Printed linen', [((s_ * 3.84 - .1, s_ * 3.84 + .1), (-4.9, -4), (0, 4.34)) for s_ in (-1, 1)])
    boxes_('South end', 'Porcelain', [((-4, 4), (-4.9, -4), (4.07, 4.27))])
    l = bpy.data.lights.new('Door lamp', 'AREA')
    l.energy, l.size, l.color = 90, 2.4, (1, .87, .74)
    o = bpy.data.objects.new('Door lamp', l)
    o.location, o.rotation_euler = (0, -2.5, 3.3), (-1.1, 0, 0)
    sc.collection.objects.link(o)
    bpy.context.view_layer.update()

if number in (6, 7):
    # The entrance's floor goes on to the room before: there before the floor is baked.
    me = bpy.data.meshes.new('Entrance floor')
    me.from_pydata([(-1.3, -9.65, 0), (1.3, -9.65, 0), (1.3, -7.6, 0), (-1.3, -7.6, 0)], [], [(0, 1, 2, 3)])
    me.materials.append(next(m for m in bpy.data.materials if m.name == ('Polished obsidian' if number == 6 else 'Lilac mirror')))
    sc.collection.objects.link(bpy.data.objects.new('Entrance floor', me))

# ---- the floor, from above, under everything that stands on it ----
f = cfg['floor']
cd = bpy.data.cameras.new('above')
cam = bpy.data.objects.new('above', cd)
sc.collection.objects.link(cam)
cd.type, cd.ortho_scale = 'ORTHO', max(f['size'])
cd.sensor_fit = 'HORIZONTAL' if f['size'][0] >= f['size'][1] else 'VERTICAL'
cam.location = (0, 0, 3)
base = f.get('ground', 0)
cd.clip_start, cd.clip_end = 3 - base - f['top'] - .06, 9 - base
draft = samples < 64
k = (512 if draft else f['px']) / max(f['size'])
if 'floor' in os.environ.get('ONLY', ''):
    for x in sc.objects:
        if hit(x.name, cfg.get('raised', [])): x.hide_render = True
        # A lamp's own reflection is only where the eye makes it: never in a floor seen from above.
        if layer != '' and x.type == 'LIGHT': x.visible_glossy = False
        if hit(x.name, cfg.get('unseen', [])): x.hide_render = True
        # Pieces of their own, however flat: only their light and shadow on the floor.
        if hit(x.name, cfg.get('above', [])): x.visible_camera = False
    if layer == '': picture(cam, round(f['size'][0] * k), round(f['size'][1] * k), f'{out}/floor{"-lit" if burning else ""}.png', 12 if draft else 28)
    else:
        # As light, not as seen on a screen.
        picture(cam, round(f['size'][0] * k), round(f['size'][1] * k), f'{out}/floor-{layer}.exr', 12 if draft else 28)
    say('floor')
    if layer != '':
        im = bpy.data.images.load(f'{out}/floor-{layer}.exr')
        a = np.empty(im.size[0] * im.size[1] * 4, 'f4')
        im.pixels.foreach_get(a)
        np.save(f'{out}/floor-{layer}.npy', a.reshape(im.size[1], im.size[0], 4)[::-1, :, :3].astype('f2'))
        os.remove(f'{out}/floor-{layer}.exr')
    # In a run of its own: after a picture, the first shape baked comes out black.
    sys.exit()

def boxes(name, material, all_):
    bm = bmesh.new()
    for (x0, x1), (y0, y1), (z0, z1) in all_:
        vs = [bm.verts.new((x, y, z)) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
        for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)): bm.faces.new([vs[i] for i in q])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    me.materials.append(next(m for m in bpy.data.materials if m.name == material))
    sc.collection.objects.link(bpy.data.objects.new(f'South wall • {material}', me))
if number == 5:
    # The hall's own south wall, with the doorway they came in by: the design is open there.
    Y, W, H = -9.05, 1.62, 3.8
    rows = {'Toasted limestone': [], 'Carved ashlar': []}
    for j in range(20):
        z = j * .431
        x = -4.6 - .57 * (j % 2)
        i = 0
        while x < 4.6:
            a, b_ = max(x, -4.6), min(x + 1.143, 4.6)
            for lo, hi in ((a, min(b_, -W)), (max(a, W), b_)) if z < H else ((a, b_),):
                if hi - lo > .02: rows['Toasted limestone' if (j * 7 + i) % 5 else 'Carved ashlar'].append(((lo, hi), (Y - .2, Y), (max(z, H) if z < H <= z + .424 and lo > -W and hi < W else z, z + .424)))
            x += 1.152
            i += 1
    for k_, v in rows.items(): boxes('South', k_, v)
    boxes('South', 'Pointing', [((-4.7, -W), (Y - .25, Y - .012), (0, 8.6)), ((W, 4.7), (Y - .25, Y - .012), (0, 8.6)), ((-W, W), (Y - .25, Y - .012), (H, 8.6))])
    boxes('South', 'Fire gilding', [((s * W - .07, s * W + .07), (Y - .3, Y + .05), (0, H + .08)) for s in (-1, 1)] + [((-W, W), (Y - .3, Y + .05), (H - .07, H + .08))]
          + [((s * 1.4 - .05, s * 1.4 + .05), (y - .06, y + .06), (0, 3.3)) for s in (-1, 1) for y in (-10.1, -11, -11.9)] + [((-1.4, 1.4), (y - .06, y + .06), (3.2, 3.3)) for y in (-10.1, -11, -11.9)])
    boxes('South', 'Enamel', [((-1.75, -1.5), (-12.6, Y - .2), (0, 3.6)), ((1.5, 1.75), (-12.6, Y - .2), (0, 3.6)), ((-1.6, 1.6), (-12.6, Y - .2), (3.4, 3.6)), ((-1.6, 1.6), (-12.6, -12.4), (0, 3.6)), ((-1.6, 1.6), (-12.6, -9.7), (-.12, -.01))])
    boxes('South', 'Lamp', [((s * 1.34 - .012, s * 1.34 + .012), (y - .02, y + .02), (.2, 3.1)) for s in (-1, 1) for y in (-10.1, -11, -11.9)])
if number == 6:
    # Its south wall, ribbed like the others, with the doorway from the knights' hall.
    Y, W, H = -6.2, 1.25, 3.2
    boxes('South', 'Carbon enamel', [((-4.5, -W), (Y - .2, Y - .08), (0, 5.3)), ((W, 4.5), (Y - .2, Y - .08), (0, 5.3)), ((-W, W), (Y - .2, Y - .08), (H, 5.3)),
          ((-1.6, -1.3), (-9.7, Y - .1), (0, 3.3)), ((1.3, 1.6), (-9.7, Y - .1), (0, 3.3)), ((-1.6, 1.6), (-9.7, Y - .1), (3.1, 3.3)), ((-1.6, 1.6), (-9.8, -9.6), (0, 3.3))])
    boxes('South', 'Rippled graphite', [((x - .043, x + .043), (Y - .1, Y), (0 if abs(x) > W + .1 else H + .1, 5.16)) for x in [i * .122 for i in range(-34, 35)]])
    boxes('South', 'Machined rose brass', [((s_ * W - .05, s_ * W + .05), (Y - .22, Y + .05), (0, H + .05)) for s_ in (-1, 1)] + [((-W, W), (Y - .22, Y + .05), (H - .05, H + .05))]
          + [((lo, hi), (Y - .02, Y + .03), (z - .02, z + .02)) for lo, hi in ((-4.1, -W), (W, 4.1)) for z in (.182, .321, 1.07, 3.81, 4.058)])
    for i_, s_ in enumerate((-1, 1)):
        boxes('South', f'Circuit {i_}', [((min(s_ * a, s_ * b_), max(s_ * a, s_ * b_)), (y - .02, y + .02), z) for y in (-7, -7.8, -8.6) for a, b_, z in ((1.25, 1.29, (.2, 2.9)), (.02, 1.25, (2.9, 2.94)))]
              + [((s_ * 1.42 - .02, s_ * 1.42 + .02), (Y + .01, Y + .05), (.3, 4.6))])
if number == 7:
    # The silk goes on across the south, parted over the doorway from the globe; behind it the globe's own walk, its two lights.
    from math import cos, sin
    W, H = 1.25, 3.2
    for s_ in (-1, 1):
        for name, lo, hi, z0 in (('Silk', W, 4.75, -.1), ('Swag', 0, W, H)):
            n_ = round((hi - lo) / .055)
            rows_ = 12 if z0 < 0 else 6
            vs, fs = [], []
            for j in range(n_ + 1):
                x = lo + (hi - lo) * j / n_
                for h in range(rows_ + 1):
                    z = z0 + (6.3 - z0) * h / rows_
                    vs.append((s_ * x, -6.42 - .06 * cos(x * 29) - .035 * sin(x * 47 + z * .3) - .05 * cos(x * 6 + z * .8), z))
                    a = len(vs) - 1
                    if j and h: fs.append((a - rows_ - 2, a - rows_ - 1, a, a - 1))
            me = bpy.data.meshes.new('South silk')
            me.from_pydata(vs, [], fs)
            me.polygons.foreach_set('use_smooth', [True] * len(fs))
            me.materials.append(bpy.data.materials['Moiré 0'])
            sc.collection.objects.link(bpy.data.objects.new('South silk • Moiré 0', me))
    boxes('South', 'Champagne', [((s_ * W - .03, s_ * W + .03), (-6.62, -6.33), (0, H + .03)) for s_ in (-1, 1)] + [((-W, W), (-6.62, -6.33), (H - .03, H + .03))])
    boxes('South', 'Deep plum', [((-1.6, -1.3), (-9.7, -6.6), (0, 3.3)), ((1.3, 1.6), (-9.7, -6.6), (0, 3.3)), ((-1.6, 1.6), (-9.7, -6.6), (3.1, 3.3)), ((-1.6, 1.6), (-9.8, -9.6), (0, 3.3)), ((-5, -1.5), (-6.9, -6.75), (0, 6.3)), ((1.5, 5), (-6.9, -6.75), (0, 6.3)), ((-1.6, 1.6), (-6.9, -6.75), (3.2, 6.3))])
    for i_, s_ in enumerate((-1, 1)):
        boxes('South', f'Circuit {i_}', [((min(s_ * a, s_ * b_), max(s_ * a, s_ * b_)), (y - .02, y + .02), z) for y in (-7.2, -7.9, -8.6) for a, b_, z in ((1.25, 1.29, (.2, 2.9)), (.02, 1.25, (2.9, 2.94)))])
if number == 8:
    # The archive's south wall, open in the design: damask over walnut, and the doorway from the mirrored walk.
    Y, W, H = -7, 1.25, 3.2
    boxes('South', 'Damask', [((-4.2, -W), (Y - .2, Y - .05), (0, 5.5)), ((W, 4.2), (Y - .2, Y - .05), (0, 5.5)), ((-W, W), (Y - .2, Y - .05), (H, 5.5))])
    boxes('South', 'Walnut', [((lo, hi), (Y - .1, Y), (.02, 1.06)) for lo, hi in ((-3.5, -W - .1), (W + .1, 3.5))] + [((s_ * 1.42 - .13, s_ * 1.42 + .13), (Y - .1, Y + .06), (0, 5.4)) for s_ in (-1, 1)] + [((-3.6, 3.6), (Y - .1, Y + .06), (5.2, 5.42))])
    boxes('South', 'Old gold', [((s_ * W - .03, s_ * W + .03), (Y - .25, Y + .08), (0, H + .04)) for s_ in (-1, 1)] + [((-W, W), (Y - .25, Y + .08), (H - .03, H + .04))]
          + [((lo, hi), (Y - .02, Y + .03), (z - .02, z + .02)) for lo, hi in ((-3.45, -1.56), (1.56, 3.45)) for z in (.12, 1.08, 1.16, 4.81, 4.94)])
    boxes('South', 'Espresso', [((-1.6, -1.3), (-8.5, Y - .1), (0, 3.4)), ((1.3, 1.6), (-8.5, Y - .1), (0, 3.4)), ((-1.6, 1.6), (-8.5, Y - .1), (3.2, 3.4)), ((-1.6, 1.6), (-8.6, -8.45), (0, 3.4))])
    boxes('South', 'Opal', [((s_ * 1.27 - .012, s_ * 1.27 + .012), (y - .012, y + .012), (.3, 2.8)) for s_ in (-1, 1) for y in (-7.5, -8.1)])
if number == 9:
    # The theater's south wall, open in the design: the same ribbed plaster, and the brass lift they came up in, its doors shut.
    from math import pi, sin
    Y, W, H = -7.74, 1.12, 2.95
    for lo, hi, z0, z1 in ((-4.7, -W, 0, 5.55), (W, 4.7, 0, 5.55), (-W, W, H, 5.55)):
        n = round((hi - lo) / .028)
        at = [(lo + (hi - lo) * i / n, Y + .056 * abs(sin((lo + (hi - lo) * i / n) / .112 * pi)), z) for i in range(n + 1) for z in (z0, (z0 + z1) / 2, z1)]
        me = bpy.data.meshes.new('South wall')
        me.from_pydata(at, [], [(i * 3 + k, i * 3 + k + 1, i * 3 + k + 4, i * 3 + k + 3) for i in range(n) for k in (0, 1)])
        me.materials.append(bpy.data.materials['Celadon plaster'])
        sc.collection.objects.link(bpy.data.objects.new('South wall', me))
    boxes('South', 'Satin brass', [((min(a, b_), max(a, b_)), (Y - .05, Y + .13), z) for s_ in (-1, 1) for a, b_, z in ((s_ * (W - .02), s_ * (W + .11), (0, H + .1)),)] + [((-W, W), (Y - .05, Y + .13), (H - .02, H + .1))]
          + [((s_ * x - .012, s_ * x + .012), (Y + .015, Y + .04), (.12, H - .1)) for s_ in (-1, 1) for x in (.06, .3, .54, .78, 1.02)] + [((lo, hi), (Y, Y + .12), (z - .03, z + .03)) for lo, hi in ((-4.65, -W - .1), (W + .1, 4.65)) for z in (.18, 4.27)])
    boxes('South', 'Alabaster', [((lo, hi), (Y, Y + .12), (z - .045, z + .045)) for lo, hi in ((-4.65, -W - .1), (W + .1, 4.65)) for z in (.38, 4.62)])
    boxes('South', 'Peacock', [((-W, -.008), (Y - .02, Y + .02), (0, H)), ((.008, W), (Y - .02, Y + .02), (0, H)), ((-5, 5), (Y - .25, Y - .15), (0, 5.6))])
if number == 10:
    # The portal: night enamel in a brass frame, and behind it the end of the star walk.
    Y, W, H = -5.42, 1.1, 2.6
    boxes('South', 'Night enamel', [((-1.78, -W), (Y - .12, Y), (0, 3.04)), ((W, 1.78), (Y - .12, Y), (0, 3.04)), ((-W, W), (Y - .12, Y), (H, 3.04)),
          ((-1.4, -1.2), (-8.7, Y - .1), (0, 2.9)), ((1.2, 1.4), (-8.7, Y - .1), (0, 2.9)), ((-1.4, 1.4), (-8.7, Y - .1), (2.75, 2.9)), ((-1.4, 1.4), (-8.8, -8.6), (0, 2.9))])
    boxes('South', 'Lapis mosaic', [((s_ * x - .045, s_ * x + .045), (Y, Y + .03), (.14, 2.9)) for s_ in (-1, 1) for x in (1.27, 1.41, 1.55)])
    boxes('South', 'Brushed brass', [((s_ * x - .035, s_ * x + .035), (Y - .16, Y + .07), (0, z)) for s_ in (-1, 1) for x, z in ((W, H + .035), (1.75, 3.08))] + [((-W, W), (Y - .16, Y + .07), (H - .035, H + .035)), ((-1.78, 1.78), (Y - .16, Y + .07), (3.02, 3.09))]
          + [((s_ * 1.17 - .03, s_ * 1.17 + .03), (y - .03, y + .03), (0, 2.75)) for s_ in (-1, 1) for y in (-6.4, -7.3, -8.2)] + [((-1.2, 1.2), (y - .03, y + .03), (2.69, 2.75)) for y in (-6.4, -7.3, -8.2)])
    rng = random.Random(10)
    boxes('South', 'Opal', [((s_ * 1.195 - .003, s_ * 1.195 + .003), (y - .005, y + .005), (z - .005, z + .005)) for s_ in (-1, 1) for y, z in ((rng.uniform(-8.5, -5.7), rng.uniform(.3, 2.65)) for _ in range(90))] + [((x - .006, x + .006), (-8.6, -8.59), (z - .006, z + .006)) for x, z in ((rng.uniform(-1.1, 1.1), rng.uniform(.3, 2.65)) for _ in range(60))])
if number == 11:
    # The garden's south end, open in the design: a clipped hedge, and the stone arch and iron gate they came in by, shut.
    Y, W, H = -6.95, 1.27, 2.62
    boxes('South', 'Boxwood', [((min(s_ * a, s_ * b_), max(s_ * a, s_ * b_)), (Y - .4 - d, Y - d), (0, z)) for s_ in (-1, 1) for a, b_, z, d in ((1.5, 2.6, 2.9, 0), (2.6, 3.7, 3.25, .05), (3.7, 4.9, 2.95, 0), (4.9, 6.9, 3.3, .05))])
    boxes('South', 'Honey limestone', [((s_ * 1.42 - .16, s_ * 1.42 + .16), (Y - .34, Y + .05), (0, H + .1)) for s_ in (-1, 1)] + [((-1.72, 1.72), (Y - .36, Y + .08), (H, H + .24))])
    boxes('South', 'Antique brass', [((-1.75, 1.75), (Y - .38, Y + .1), (H + .24, H + .28))] + [((s_ * 1.42 - .18, s_ * 1.42 + .18), (Y - .36, Y + .07), (z, z + .04)) for s_ in (-1, 1) for z in (.18, H - .1)])
    boxes('South', 'Forest iron', [((x - .016, x + .016), (Y - .16, Y - .13), (0, H)) for x in [i * .126 for i in range(-9, 10)]] + [((-W, W), (Y - .17, Y - .12), (z - .02, z + .02)) for z in (.12, 1.2, 1.36, 2.4)])
    boxes('South', 'Mulberry dusk', [((-7, 7), (-8.3, -8.2), (-1, 10.4))])
if number == 12:
    # The hall's south wall, open in the design: the same damask, gilt and walnut, and the tall doors they came in by, shut.
    Y, W, H = -5.42, 1.12, 3.1
    side = lambda a, b_: [(-b_, -a), (a, b_)]
    boxes('South', 'Silk damask', [(x, (Y - .2, Y - .05), (0, 5)) for x in side(W, 4.96)] + [((-W, W), (Y - .2, Y - .05), (H, 5))])
    boxes('South', 'Lacquer', [(x, (Y - .1, Y - .04), (.02, H)) for x in side(.006, W)] + [(x, (Y - .05, Y - .02), (.4, 3.7)) for x in side(1.75, 4.2)])
    boxes('South', 'Walnut', [(x, (Y - .1, Y + .1), (0, H + .22)) for x in side(W, W + .2)] + [((-W - .2, W + .2), (Y - .1, Y + .1), (H, H + .22))])
    boxes('South', 'Fluted gilt', [((-4.8, -W - .2), (Y - .04, Y + .05), (z - .03, z + .03)) for z in (.1, .24, 3.86, 4, 4.79)] + [((W + .2, 4.8), (Y - .04, Y + .05), (z - .03, z + .03)) for z in (.1, .24, 3.86, 4, 4.79)]
          + [(x, (Y - .02, Y + .12), (0, H)) for x in side(W - .02, W + .02)] + [((-W, W), (Y - .02, Y + .12), (H - .02, H + .02)), ((-W - .24, W + .24), (Y - .1, Y + .14), (H + .2, H + .26))]
          + [(x, (Y - .04, Y - .01), z) for a in (.1, .56) for z in ((.2, 1.05), (1.25, H - .2)) for x in side(a, a + .022) + side(a + .42, a + .442)]
          + [(x, (Y - .04, Y - .01), (z, z + .022)) for a in (.1, .56) for z in (.2, 1.03, 1.25, H - .222) for x in side(a, a + .442)]
          + [(x, (Y - .04, Y + .05), (1.05, 1.36)) for x in side(.035, .065)]
          + [(x, (Y - .03, Y), z) for x in side(1.75, 1.79) + side(4.16, 4.2) for z in ((.4, 3.7),)] + [(x, (Y - .03, Y), (z, z + .04)) for z in (.4, 3.66) for x in side(1.75, 4.2)])
if number == 5:
    # A knight's sword stays planted on its stone while they bow: a part of its own, turning about its tip.
    for o in [o for o in sc.objects if o.name.startswith('Harness') and o.type == 'MESH']:
        rank = o.parent.name.split(' • ')[0]
        tip = bpy.data.objects.get('Sword ' + rank[5:])
        if not tip:
            tip = bpy.data.objects.new('Sword ' + rank[5:], None)
            sc.collection.objects.link(tip)
            tip.location = o.matrix_world @ Vector((0, -.476, .477))
        blade = o.copy()
        blade.data, o.data = o.data.copy(), o.data.copy()
        blade.name = o.name.replace('Harness', 'Blade')
        sc.collection.objects.link(blade)
        for x, keep in ((blade, True), (o, False)):
            bm = bmesh.new()
            bm.from_mesh(x.data)
            left = set(bm.faces)
            out_ = []
            while left:
                todo, isle = [left.pop()], []
                while todo:
                    q = todo.pop()
                    isle.append(q)
                    for v in q.verts:
                        for n in v.link_faces:
                            if n in left:
                                left.remove(n)
                                todo.append(n)
                c = [v.co for q in isle for v in q.verts]
                sword = min(v.y for v in c) > -.6 and max(v.y for v in c) < -.39 and (max(v.z for v in c) < 1.6 or abs(min(v.x for v in c) + max(v.x for v in c)) < .02)
                if sword != keep: out_ += isle
            bmesh.ops.delete(bm, geom=out_, context='FACES')
            bm.to_mesh(x.data)
            bm.free()
        w = blade.matrix_world.copy()
        blade.parent = tip
        bpy.context.view_layer.update()
        blade.matrix_world = w
    bpy.context.view_layer.update()

# ---- thinner shapes ----
dg = bpy.context.evaluated_depsgraph_get()
class Piece: pass
pieces = []
for o in sc.objects:
    if o.type != 'MESH' or o.hide_render or hit(o.name, cfg.get('bevel', [])): continue
    for m in o.modifiers:
        if m.type == 'BEVEL': m.show_render = m.show_viewport = False
bpy.context.view_layer.update()
part_of = {v: k for k, v in cfg['parts'].items()}
for o in list(sc.objects):
    if o.type != 'MESH' or o.hide_render or hit(o.name, cfg['drop']) or hit(o.name, cfg['floor_only']): continue
    p = Piece()
    p.name, p.src = o.name, o
    p.part = part_of.get(o.parent.name) if o.parent else None
    p.part = p.part or next((k for k, v in cfg['named'].items() if hit(o.name, v)), None) or ('Beyond' if hit(o.name, cfg['beyond']) else 'Shell')
    p.kind = 'atlas' if hit(o.name, cfg['atlas']) else 'tile' if hit(o.name, cfg['tiles']) else 'plain'
    thin = next((v for k, v in cfg['thin'].items() if k in o.name), 1)
    bm = bmesh.new()
    if hit(o.name, cfg.get('bevel', [])): bm.from_object(o, bpy.context.evaluated_depsgraph_get())
    else: bm.from_mesh(o.data)
    bm.transform(o.matrix_world)
    if thin < 1:
        me = bpy.data.meshes.new('t')
        bm.to_mesh(me)
        t = bpy.data.objects.new('t', me)
        sc.collection.objects.link(t)
        d = t.modifiers.new('d', 'DECIMATE')
        d.ratio = thin
        bm.free()
        bm = bmesh.new()
        bm.from_object(t, bpy.context.evaluated_depsgraph_get())
        bpy.data.objects.remove(t)
    # Nothing twice: what lies flat on the floor is in its picture.
    flat = [] if hit(o.name, cfg.get('raised', []) + cfg.get('kept', [])) or ((p.part == 'Beyond' or hit(o.name, cfg['beyond'])) and cfg.get('beyond_floor')) else [q for q in bm.faces if (f.get('slab') and all(v.co.z < f['top'] for v in q.verts)) or all(f.get('low', -99) < v.co.z < base + f['top'] and abs(v.co.x) < f['size'][0] / 2 - .01 and abs(v.co.y) < f['size'][1] / 2 - .01 for v in q.verts)]
    bmesh.ops.delete(bm, geom=flat, context='FACES')
    # What reaches through a wall is cut off there: a point and the way to keep.
    for at, way in (v for k, v in cfg.get('clip', {}).items() if k in o.name):
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=at, plane_no=way, clear_inner=True)
    most = .6 if p.kind == 'atlas' else next((v for k, v in cfg['long'].items() if k and k in o.name), cfg['long'][''])
    if hit(o.name, cfg.get('fans', [])): bmesh.ops.triangulate(bm, faces=bm.faces[:])
    for _ in range(7):
        long = [e for e in bm.edges if e.calc_length() > most]
        if not long: break
        bmesh.ops.subdivide_edges(bm, edges=long, cuts=1, use_grid_fill=True)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    p.bm = bm
    pieces.append(p)
say('pieces', len(pieces), sum(len(p.bm.faces) for p in pieces))

# ---- what can be seen from somewhere in the room ----
def tree(ps):
    vs, fs = [], []
    for p in ps:
        n = len(vs)
        p.bm.verts.index_update()
        vs.extend(v.co.copy() for v in p.bm.verts)
        fs.extend([n + v.index for v in q.verts] for q in p.bm.faces)
    return BVHTree.FromPolygons(vs, fs, epsilon=0)
clear = ('Water', 'Jets', 'Glass')
moving = ('Door', 'Sword', 'Crest', 'Bow', 'Blade', 'Lift', 'Lid', 'Envelope', 'Flap', 'Wax', 'Curtain')
# A stage may be gone, or stand elsewhere: it hides nothing but itself (its curtain up).
apart = tuple(cfg.get('apart', ['-']))
stage = lambda part: {'Window': '1', 'Boat': '2', 'Tail': '3'}.get(part, part[-1])
shut = tree([p for p in pieces if p.part not in clear and not p.part.startswith(moving + apart)])
eyes = [Vector(e) for e in cfg['eyes']]
# A door hides itself only: it stands open or closed.
leaf = {k: tree([p for p in pieces if p.part == k]) for k in {p.part for p in pieces} if k.startswith(moving)}
leaf |= {k: tree([p for p in pieces if p.part.startswith(apart) and not p.part.startswith('Curtain') and stage(p.part) == stage(k)]) for k in {p.part for p in pieces} if k.startswith(apart) and not k.startswith('Curtain')}
def sees(s, n, first=0, shut=shut, front=99):
    """Which of the eyes sees a point on that side of its face (or -1)."""
    for i in range(len(eyes)):
        i = (i + first) % len(eyes)
        if eyes[i].y > front: continue
        way = eyes[i] - s
        if way.dot(n) <= 0: continue
        far = way.length
        way.normalize()
        if shut.ray_cast(s + n * .002 + way * .004, way, far)[0] is None: return i
    return -1
# Flat plates one behind the other are only looked at from in front.
front = lambda p: next((v for k, v in cfg.get('front', {}).items() if p.part.startswith(k)), 99)
some = os.environ.get('ONLY', '')
pieces = [p for p in pieces if p.part.startswith(some)]
for p in pieces:
    if p.part in clear or hit(p.name, cfg.get('whole', [])): continue
    # Cloth along a wall shows one side: the room's.
    cloth = hit(p.name, cfg.get('cloth', []))
    if cloth:
        bmesh.ops.reverse_faces(p.bm, faces=[q for q in p.bm.faces if q.normal.x * q.calc_center_median().x > 0])
        p.bm.normal_update()
    gone, back = [], []
    last = 0
    for q in p.bm.faces:
        c = q.calc_center_median()
        spots = [c] + [v.co.lerp(c, .12) for v in q.verts]
        for side in (1,) if cloth else (1, -1):
            i = next((i for i in (sees(s, q.normal * side, last, leaf.get(p.part, shut), front(p)) for s in spots) if i >= 0), -1)
            if i >= 0: break
        if i < 0: gone.append(q)
        else:
            last = i
            if side < 0: back.append(q)
    # A flat face is whole: the other half of one that is seen stays.
    hidden, turned = set(gone), set(back)
    for q in list(gone):
        half = next((r for e in q.edges for r in e.link_faces if r is not q and r not in hidden and r.normal.dot(q.normal) > .999), None)
        if not half: continue
        gone.remove(q)
        if half in turned: back.append(q)
    # Some shapes were drawn inside out: turned to the room.
    if back: bmesh.ops.reverse_faces(p.bm, faces=back)
    if back: p.bm.normal_update()
    bmesh.ops.delete(p.bm, geom=gone, context='FACES')
say('seen', sum(len(p.bm.faces) for p in pieces))

# ---- the light, at every corner ----
def grade(px):
    """Scene light to the designer's look (AgX, exposure), as shown on a screen."""
    n = len(px)
    w = 1024
    h = -(-n // w)
    im = bpy.data.images.new('g', w, h, float_buffer=True)
    im.colorspace_settings.name = 'Linear Rec.709'
    a = np.ones((w * h, 4), 'f4')
    a[:n, :3] = np.clip(px[:, :3], 0, None)
    im.pixels.foreach_set(a.ravel())
    keep = sc.render.image_settings.file_format, sc.render.image_settings.color_mode, sc.render.image_settings.color_depth
    sc.render.image_settings.file_format, sc.render.image_settings.color_mode, sc.render.image_settings.color_depth = 'PNG', 'RGB', '16'
    im.save_render(f'{out}/g.png', scene=sc)
    sc.render.image_settings.file_format, sc.render.image_settings.color_mode, sc.render.image_settings.color_depth = keep
    bpy.data.images.remove(im)
    im = bpy.data.images.load(f'{out}/g.png', check_existing=False)
    im.colorspace_settings.name = 'Non-Color'
    a = np.empty(w * h * 4, 'f4')
    im.pixels.foreach_get(a)
    bpy.data.images.remove(im)
    os.remove(f'{out}/g.png')
    return a.reshape(-1, 4)[:n, :3]

eye = bpy.data.objects.new('eye', bpy.data.cameras.new('eye'))
sc.collection.objects.link(eye)
eye.location = cfg.get('eye', (0, -1.2, 1.7))
sc.camera = eye
b = sc.render.bake
b.view_from = 'ACTIVE_CAMERA' if os.environ.get('VIEW') == 'camera' else 'ABOVE_SURFACE'
cy.use_denoising = False
mean = {}
def plain(m):
    """A patterned material with its pattern's middle colour in place of the picture; the picture is laid on again in the browser."""
    t = m.node_tree
    im = next(n for n in t.nodes if n.type == 'TEX_IMAGE')
    a = np.array(im.image.pixels[:], 'f4').reshape(-1, 4)
    c = np.where(a[:, :3] <= .04045, a[:, :3] / 12.92, ((a[:, :3] + .055) / 1.055) ** 2.4).mean(0)
    for l in list(im.outputs[0].links):
        s = l.to_socket
        t.links.remove(l)
        if s.type == 'RGBA': s.default_value = (*c, 1)
    mean[m.name] = c.tolist()
for p in pieces:
    if p.kind == 'tile' and p.src.data.materials[0].name not in mean: plain(p.src.data.materials[0])

def probe(p):
    """The piece's faces apart, a hair above it, so that corners in other shapes still see the room."""
    bm = p.bm
    bm.verts.index_update()
    uv = bm.loops.layers.uv.active
    P, N, F, U, M, B = [], [], [], [], [], []
    last = 0
    for q in bm.faces:
        c = q.calc_center_median()
        for l in q.loops:
            P.append(l.vert.co)
            n = l.vert.normal if q.smooth else q.normal
            N.append(n if n.dot(q.normal) > .2 else q.normal)
            F.append(l.vert.co.lerp(c, .1) + q.normal * .0025)
            U.append(l[uv].uv if uv else (0, 0))
            i = 0 if p.part in clear else sees(F[-1], q.normal, last, leaf.get(p.part, shut), front(p))
            B.append(i < 0)
            last = max(i, 0)
        M.append(q.material_index)
    p.pos, p.nor, p.uv = np.array(P, 'f4').reshape(-1, 3), np.array(N, 'f4').reshape(-1, 3), np.array(U, 'f4').reshape(-1, 2)
    p.buried = np.array(B)
    n = len(P)
    me = bpy.data.meshes.new('probe')
    me.from_pydata(F, [], [(i, i + 1, i + 2) for i in range(0, n, 3)])
    for m in p.src.data.materials: me.materials.append(m)
    me.polygons.foreach_set('material_index', M)
    me.polygons.foreach_set('use_smooth', [True] * (n // 3))
    me.normals_split_custom_set([tuple(x) for x in p.nor])
    c = me.color_attributes.new('bake', 'FLOAT_COLOR', 'CORNER')
    me.color_attributes.active_color = c
    o = bpy.data.objects.new('probe ' + p.name, me)
    sc.collection.objects.link(o)
    for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter', 'visible_shadow'): setattr(o, k, False)
    return o

def bake(ps):
    os_ = [probe(p) for p in ps if len(p.bm.faces)]
    ps = [p for p in ps if len(p.bm.faces)]
    if not ps: return
    for o in sc.objects: o.select_set(False)
    for o in os_: o.select_set(True)
    bpy.context.view_layer.objects.active = os_[0]
    cy.samples = samples
    bpy.ops.object.bake(type='COMBINED', target='VERTEX_COLORS')
    for p, o in zip(ps, os_):
        a = np.empty(len(o.data.loops) * 4, 'f4')
        o.data.color_attributes['bake'].data.foreach_get('color', a)
        a = a.reshape(-1, 3, 4)[:, :, :3]
        # A corner inside another shape is in the dark: it takes the colour of the face's corners in the open.
        w = (~p.buried).reshape(-1, 3, 1).astype('f4')
        n = w.sum(1, keepdims=True)
        mid = np.where(n > 0, (a * w).sum(1, keepdims=True) / np.maximum(n, 1), a.max(1, keepdims=True))
        p.light = np.where(w > 0, a, mid).reshape(-1, 3)
        bpy.data.objects.remove(o)

# The far side of the doors, seen from there.
far = lambda p: p.part == 'Beyond' or ('eye_beyond' in cfg and hit(p.name, cfg['beyond']))
doors = [o for o in sc.objects if o.parent and part_of.get(o.parent.name, '').startswith('Door')]
# Small things that lie on each other and come apart later: each in the open, without the others' shadow under it.
alone = [p for p in pieces if hit(p.name, cfg.get('alone', []))]
for p in alone: p.src.hide_render = True
# What may be elsewhere, or not there at all: the room is lit without it, and it by itself in the room.
aside = [p for p in pieces if p not in alone and p.part.startswith(apart)]
for p in aside: p.src.hide_render = True
bake([p for p in pieces if p.kind != 'atlas' and not far(p) and p not in alone and p not in aside])
for p in aside: p.src.hide_render = False
bake(aside)
for p in alone:
    p.src.hide_render = False
    bake([p])
    p.src.hide_render = True
for p in alone: p.src.hide_render = False
say('corners')
for o in doors: o.hide_render = True
if 'eye_beyond' in cfg: eye.location = cfg['eye_beyond']
bake([p for p in pieces if p.kind != 'atlas' and far(p)])
for o in doors: o.hide_render = False
say('beyond')

# ---- the walls' own picture ----
walls = [p for p in pieces if p.kind == 'atlas']
if walls:
    p = walls[0]
    px = 512 if draft else cfg['atlas_px']
    for x in sc.objects: x.select_set(False)
    for q in walls:
        me = bpy.data.meshes.new('walls')
        for l in list(q.bm.loops.layers.uv.values()): q.bm.loops.layers.uv.remove(l)
        q.bm.to_mesh(me)
        for m in q.src.data.materials: me.materials.append(m)
        o = bpy.data.objects.new('walls', me)
        sc.collection.objects.link(o)
        o.select_set(True)
        q.src.hide_render = True
    bpy.context.view_layer.objects.active = o
    if len(walls) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    me = o.data
    for d in doors: d.hide_render = True
    me.uv_layers.new(name='atlas')
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.dissolve_limited(angle_limit=.01)
    bpy.ops.mesh.quads_convert_to_tris()
    bpy.ops.uv.smart_project(angle_limit=1.1, island_margin=.004, area_weight=0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    im = bpy.data.images.new('atlas', px, px, float_buffer=True)
    im.colorspace_settings.name = 'Linear Rec.709'
    for m in me.materials:
        n = m.node_tree.nodes.new('ShaderNodeTexImage')
        n.image = im
        m.node_tree.nodes.active = n
    b.margin = 6
    cy.samples = max(8, samples // 4)
    bpy.ops.object.bake(type='COMBINED', target='IMAGE_TEXTURES')
    a = np.empty(px * px * 4, 'f4')
    im.pixels.foreach_get(a)
    g = grade(a.reshape(-1, 4)).reshape(px, px, 3)
    np.save(f'{out}/atlas.npy', (g * 65535).astype('u2'))
    me.calc_loop_triangles()
    li = [l for t in me.loop_triangles for l in t.loops]
    p.pos = np.array([me.vertices[me.loops[i].vertex_index].co for i in li], 'f4')
    p.nor = np.repeat(np.array([t.normal for t in me.loop_triangles], 'f4'), 3, 0)
    p.uv = np.array([me.uv_layers['atlas'].data[i].uv for i in li], 'f4')
    p.light = np.ones_like(p.pos)
    for q in walls: q.src.hide_render = False
    for d in doors: d.hide_render = False
    bpy.data.objects.remove(o)
    say('walls', len(li) // 3)

# ---- the silk on its round rail: its light closed and open (engine/silk.ts moves it) ----
if cfg.get('silk') and not some:
    from math import cos, exp, pi, sin
    nx, ny, at = cfg['silk']['x'], cfg['silk']['y'], cfg['silk']['centre']
    def fabric(j, u, t, f):
        # The designer's own cloth (silk.py), closed all the way round behind too.
        z = 4.015 - 3.899 * t
        a0 = -.009 + 1.377 * f + (.22 * exp(-((t - .637) / .256) ** 2) - .122 * t * t) * f
        a = a0 + (pi + (2.152 - pi) * f - a0) * u - .119 * t * (1 - u) * sin(f * pi)
        ph = 26 * pi * u + .128 * sin(t * 6) * sin(10 * u) + .18 * sin(t * 4 + u * 3) * f
        r = 1.481 + (.059 + .016 * t - .016 * f) * sin(ph) + .015 * cos(ph * 2) + .011 * sin(39 * u + 10 * t)
        return (j * r * sin(a), at - r * cos(a), z + t ** 8 * (.022 * cos(ph) + .031 * sin(u * 11 + .36)))
    for o in sc.objects:
        if hit(o.name, ['Silk border', 'Sliders', 'S03_Marble_Drape']): o.hide_render = True
    out_ = []
    for f, inside in ((0, False), (1, False), (1, True)):
        cloth, probes = [], []
        for j in (-1, 1):
            vs = [fabric(j, x / nx, y / ny, f) for x in range(nx + 1) for y in range(ny + 1)]
            fs = [(x * (ny + 1) + y, x * (ny + 1) + y + 1, (x + 1) * (ny + 1) + y + 1, (x + 1) * (ny + 1) + y) for x in range(nx) for y in range(ny)]
            if (j < 0) != inside: fs = [q[::-1] for q in fs]
            me = bpy.data.meshes.new('cloth')
            me.from_pydata(vs, [], fs)
            me.materials.append(bpy.data.materials['Moire   /   juniper'])
            me.polygons.foreach_set('use_smooth', [True] * len(fs))
            me.update()
            o = bpy.data.objects.new('cloth', me)
            sc.collection.objects.link(o)
            cloth.append(o)
            pm = me.copy()
            n = np.empty(len(vs) * 3, 'f4'); pm.vertices.foreach_get('normal', n)
            co = np.array(vs, 'f4').ravel() + n * .004
            pm.vertices.foreach_set('co', co)
            pm.color_attributes.active_color = pm.color_attributes.new('bake', 'FLOAT_COLOR', 'CORNER')
            q = bpy.data.objects.new('cloth probe', pm)
            sc.collection.objects.link(q)
            for k_ in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter', 'visible_shadow'): setattr(q, k_, False)
            probes.append(q)
        for o in sc.objects: o.select_set(False)
        for o in probes: o.select_set(True)
        bpy.context.view_layer.objects.active = probes[0]
        cy.samples = samples
        bpy.ops.object.bake(type='COMBINED', target='VERTEX_COLORS')
        for q in probes:
            a = np.empty(len(q.data.loops) * 4, 'f4')
            q.data.color_attributes['bake'].data.foreach_get('color', a)
            at_ = np.empty(len(q.data.loops), 'i4'); q.data.loops.foreach_get('vertex_index', at_)
            m = np.zeros((len(q.data.vertices), 3)); c = np.zeros(len(m))
            np.add.at(m, at_, a.reshape(-1, 4)[:, :3]); np.add.at(c, at_, 1)
            out_.append(grade((m / c[:, None]).astype('f4')).reshape(nx + 1, ny + 1, 3).transpose(1, 0, 2))
        for o in cloth + probes: bpy.data.objects.remove(o)
    np.save(f'{out}/silk.npy', np.concatenate(out_))
    say('silk')

data, info = {}, []
for i, p in enumerate(q for q in pieces if hasattr(q, 'light')):
    m = p.src.data.materials[0].name if p.src.data.materials else ''
    data[f'p{i}'], data[f'n{i}'], data[f'u{i}'], data[f'l{i}'] = p.pos, p.nor, p.uv, p.light
    data[f'c{i}'] = p.light if p.kind == 'atlas' or layer != '' else grade(p.light)
    info.append(dict(name=p.name, part=p.part, kind=p.kind, material=m, mean=mean.get(m), tris=len(p.pos) // 3))
pivots = {k: list(bpy.data.objects[v].matrix_world.translation) for k, v in cfg['parts'].items()} | {k: list(v) for k, v in cfg.get('pivots', {}).items()}
if some:
    old = np.load(f'{out}/room.npz')
    new = {d['name']: i for i, d in enumerate(info)}
    was, fresh, data = json.loads(str(old['info']))['pieces'], data, {}
    for i, d in enumerate(was):
        j = new.get(d['name'])
        for k in 'pnulc': data[f'{k}{i}'] = old[f'{k}{i}'] if j is None else fresh[f'{k}{j}']
    info = [info[new[d['name']]] if d['name'] in new else d for d in was]
if layer == 0:
    # The designer's look as a table: scene light in (log2 of light + 2^-10, 14 stops from 2^-10), what a screen shows out.
    k = 2 ** (np.arange(33) / 32 * 14 - 10) - 2 ** -10
    np.save(f'{out}/look.npy', grade(np.array([(k[r_], k[g_], k[b_]) for b_ in range(33) for g_ in range(33) for r_ in range(33)], 'f4')).reshape(33, 33, 33, 3))
np.savez_compressed(f'{out}/room{"-lit" if burning else "" if layer == "" else f"-{layer}"}.npz', info=json.dumps(dict(pieces=info, pivots=pivots, floor=cfg['floor']['size'], ground=base, shape=cfg['floor'].get('shape'))), **data)
say('done', sum(i['tris'] for i in info))
