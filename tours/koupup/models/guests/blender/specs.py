import json, sys, os
S = os.environ.get('GUESTS_WORK', os.path.expanduser('~/guests-work'))  # MakeHuman's data and the build's outputs (README)
D = S + '/mpfb_a3/src/mpfb/data'
A = S + '/mhassets'
T = D + '/targets'
def exists(n):
    for r, _, fs in os.walk(T):
        if n + '.target.gz' in fs: return True
    return False
def macro(gender, race, prop=0.7, height=0.0, cup=0.0, years=25):
    # MakeHuman's ages: child = 11, young = 25; younger than 25 is a blend of the two
    yw = min(1.0, max(0.0, (years - 11) / 14))
    g = gender
    t = {}
    for age, aw in (('young', yw), ('child', 1 - yw)):
        if aw <= 0: continue
        add = {f'universal-{g}-{age}-averagemuscle-averageweight': 1.0}
        for r, w in race.items(): add[f'{r}-{g}-{age}'] = w
        add[f'{g}-{age}-averagemuscle-averageweight-idealproportions'] = prop
        if height > 0: add[f'{g}-{age}-averagemuscle-averageweight-maxheight'] = height
        if height < 0: add[f'{g}-{age}-averagemuscle-averageweight-minheight'] = -height
        if cup > 0: add[f'{g}-{age}-averagemuscle-averageweight-maxcup-averagefirmness'] = cup
        for n, w in add.items():
            if exists(n): t[n] = t.get(n, 0) + w * aw
    return t
def both(name, w):  # a left/right pair
    return {f'l-{name}': w, f'r-{name}': w}
EYES = 'x_system/eyes/high-poly/high-poly.mhclo'
def eyes(col): return {'name': 'high-polyEyes', 'mhclo': EYES, 'mhmat': f'../materials/{col}.mhmat', 'rough': 0.08, 'spec': 0.6, 'alpha': True}
def brows(n, tint): return {'name': 'eyebrows', 'mhclo': f'x_system/eyebrows/{n}/{n}.mhclo', 'alpha': True, 'tint': tint, 'rough': 0.8}
def lashes(n): return {'name': 'eyelashes', 'mhclo': f'x_system/eyelashes/{n}/{n}.mhclo', 'alpha': True, 'rough': 0.8}
def find(n):
    for r, _, fs in os.walk(A):
        if n + '.mhclo' in fs: return os.path.relpath(os.path.join(r, n + '.mhclo'), A)
    raise SystemExit(n)
chars = {}
# Doctor A: dark navy scrubs, green eyes, long dark-brown hair
tA = macro('female', {'caucasian': 0.85, 'african': 0.05, 'asian': 0.10}, prop=0.8, height=0.2, cup=0.1, years=21)
tA.update({'nose-scale-horiz-decr': 0.25, 'nose-point-width-decr': 0.3, 'nose-volume-decr': 0.2,
           'mouth-lowerlip-volume-incr': 0.35, 'mouth-upperlip-volume-incr': 0.25, 'mouth-cupidsbow-incr': 0.3,
           **both('eye-scale-incr', 0.25), **both('cheek-bones-incr', 0.3), 'chin-width-decr': 0.2,
           'head-oval': 0.4, 'head-age-decr': 0.5, **both('eye-corner1-up', 0.2)})
chars['doctorA'] = {'targets': tA, 'skin': 'x_system/skins/young_caucasian_female/young_caucasian_female.mhmat',
  'skinTint': [0.86, 0.68, 0.55], 'bodyName': 'female_body',
  'proxies': [eyes('green'), brows('eyebrow010', [0.35, 0.25, 0.2]), lashes('eyelashes02'),
    {'name': 'hair', 'mhclo': find(os.environ.get('HAIR_A', 'elvs_that_80s_babe_hair')), 'alpha': True, 'gray': True, 'tint': [0.36, 0.22, 0.14], 'rough': 0.78, 'spec': 0.12},
    {'name': 'scrubs_top', 'mhclo': find('toigo_basic_tucked_t-shirt'), 'vneck': [0.14, 0.07], 'tint': [0.045, 0.065, 0.16], 'gray': True, 'rough': 0.85},
    {'name': 'shoes', 'mhclo': 'x_system/clothes/shoes05/shoes05.mhclo', 'rough': 0.6},
    {'name': 'scrubs_trousers', 'mhclo': find('toigo_wool_pants'), 'tint': [0.045, 0.065, 0.16], 'gray': True, 'rough': 0.85}]}
# Doctor B: green scrubs, blue eyes, wavy chestnut hair
tB = macro('female', {'caucasian': 0.9, 'asian': 0.1}, prop=0.75, height=0.15, cup=0.05, years=21)
tB.update({'nose-scale-vert-decr': 0.2, 'nose-point-up': 0.3, 'nose-width1-decr': 0.2,
           'mouth-scale-horiz-incr': 0.15, 'mouth-lowerlip-volume-incr': 0.25, 'mouth-angles-up': 0.25,
           **both('eye-scale-incr', 0.3), **both('cheek-volume-incr', 0.25), 'head-round': 0.35, 'head-age-decr': 0.5, 'chin-prominent-decr': 0.2,
           'eyebrows-angle-up': 0.2})
chars['doctorB'] = {'targets': tB, 'skin': 'x_system/skins/young_caucasian_female/young_caucasian_female.mhmat',
  'skinTint': [0.93, 0.77, 0.66], 'bodyName': 'female_body',
  'proxies': [eyes('blue'), brows('eyebrow006', [0.5, 0.33, 0.24]), lashes('eyelashes02'),
    {'name': 'hair', 'mhclo': find(os.environ.get('HAIR_B', 'elvs_hazel_hair')), 'alpha': True, 'gray': True, 'tint': [0.78, 0.45, 0.26], 'rough': 0.78, 'spec': 0.12},
    {'name': 'scrubs_top', 'mhclo': find('toigo_basic_tucked_t-shirt'), 'vneck': [0.14, 0.07], 'tint': [0.07, 0.25, 0.17], 'gray': True, 'rough': 0.85},
    {'name': 'shoes', 'mhclo': 'x_system/clothes/shoes05/shoes05.mhclo', 'rough': 0.6},
    {'name': 'scrubs_trousers', 'mhclo': find('toigo_wool_pants'), 'tint': [0.07, 0.25, 0.17], 'gray': True, 'rough': 0.85}]}
# The architect: shirt, trousers, glasses, styled hair
tM = macro('male', {'caucasian': 0.85, 'african': 0.05, 'asian': 0.1}, prop=0.7, height=0.25, years=22)
tM.update({'chin-width-incr': 0.15, 'nose-scale-horiz-decr': 0.1, 'head-square': 0.2, 'head-age-decr': 0.4, **both('cheek-bones-incr', 0.2),
           'mouth-lowerlip-volume-incr': 0.1})
chars['architect'] = {'targets': tM, 'skin': 'x_system/skins/young_caucasian_male/young_caucasian_male.mhmat',
  'skinTint': [0.84, 0.66, 0.52], 'bodyName': 'male_body',
  'proxies': [eyes('brown'), brows('eyebrow001', [0.3, 0.22, 0.18]), lashes('eyelashes01'),
    {'name': 'hair', 'mhclo': find(os.environ.get('HAIR_M', 'short02')), 'alpha': True, 'gray': True, 'tint': [0.11, 0.095, 0.09], 'rough': 0.75, 'spec': 0.12},
    {'name': 'shirt', 'mhclo': find('elvs_male_shirt_untucked_bd1'), 'gray': True, 'gmap': [0.4, 0.7], 'tint': [0.62, 0.74, 0.88], 'rough': 0.8},
    {'name': 'trousers', 'mhclo': find('mindfront_male_trousers_1'), 'gray': True, 'gmap': [0.6, 0.6], 'tint': [0.06, 0.06, 0.068], 'rough': 0.8},
    {'name': 'shoes', 'mhclo': 'x_system/clothes/shoes01/shoes01.mhclo', 'rough': 0.4},
    {'name': 'glasses', 'mhclo': find('spamrakuen_tbm_glasses_frames_01'), 'rough': 0.3, 'alpha': True}]}
name = sys.argv[1]
c = chars[name]
c.update({'name': name, 'data': D, 'assets': A, 'out': f'{S}/chars/{name}'})
json.dump(c, open(f'{S}/chars/{name}.json', 'w'), indent=1)
