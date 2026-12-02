"""Art direction for every sword: identity-preserving remasters of the 20 v2
swords plus the 10 v3 swords. Ramps run dark -> light (5 tones for blades,
3 for guards and pommels)."""

STEEL = ['#3b4252', '#6b7586', '#a3adbd', '#d4dbe6', '#f4f7fb']
DARK_GRIP = ['#2a1d16', '#4a3226', '#6b4a37']
LEATHER = ['#3a2418', '#5e3b26', '#835537']
GOLD = ['#8a5a12', '#d69a2a', '#ffe08a']
SILVER = ['#596273', '#a9b3c2', '#eef2f7']
IRON = ['#3a3e48', '#6d7380', '#a8afbb']
BONE = ['#8c8270', '#cfc5ad', '#f4eedd']

def sword(blade, guard, grip=None, pommel=None, deco=(), glint=True):
    blade = {'start': 10.2, 'len': 37.2, 'tip': 3.4, **blade, 'w': blade.get('w', 1.55) + 0.2}
    if 'w_mid' in blade:
        blade['w_mid'] = blade['w_mid'] + 0.2
    if 'w_end' in blade:
        blade['w_end'] = blade['w_end'] + 0.2
    return {
        'blade': blade,
        'guard': {'at': 9.2, 'span': 3.4, 'thick': 1.2, **guard, 'span': guard.get('span', 3.4) + 1.1, 'thick': guard.get('thick', 1.2) + 0.25},
        'grip': {'from': 2.1, 'w': 0.85, 'ramp': DARK_GRIP, 'wrap': True, **(grip or {})},
        'pommel': {'r': 1.7, 'ramp': guard['ramp'], **(pommel or {})},
        'deco': list(deco),
        'glint': glint,
    }

SPECS = {
    # ------------------------------------------------------------------ v2 remasters
    'ember_blade': sword(
        {'ramp': STEEL, 'w': 1.45, 'w_mid': 1.3},
        {'ramp': GOLD, 'style': 'wings', 'span': 3.2},
        {'ramp': LEATHER},
        deco=[('gradient', ['#ff5a1a', '#ff9a3c', '#d4dbe6', '#e8edf3'], 0.0, 0.7, 0.75), ('edge', '#ffd27a', 'lit', 0.0, 0.35)],
    ),
    'inferno_sword': sword(
        {'ramp': ['#6b1d08', '#b7400f', '#e8711d', '#ffa53d', '#ffe08a'], 'w': 1.75, 'w_mid': 1.6, 'fuller': '#ffcf5a'},
        {'ramp': ['#2c1712', '#5a2a1c', '#8c4a2a'], 'style': 'horns', 'span': 3.6, 'gem': '#ff7a1a'},
        {'ramp': ['#1e1210', '#3c2418', '#5a3620']},
        deco=[('flames', ['#ff3b0f', '#ffb02e', '#ff6a14']), ('sparkles', '#fff3b0', 3), ('embers', ['#ffb02e', '#ff6a14', '#ffe08a'], 5)],
    ),
    'thunder_sword': sword(
        {'ramp': ['#3b4a63', '#6f84a6', '#aebfd8', '#dfe8f5', '#ffffff'], 'w': 1.6},
        {'ramp': ['#6e3b16', '#b86a2e', '#eaa25e'], 'style': 'wings', 'span': 3.7, 'bend': 0.8, 'gem': '#ffe14a'},
        {'ramp': ['#2a1d16', '#5a3a24', '#7a5636']},
        deco=[('zigzag', '#ffd83a', 0.6, 2.6), ('edge', '#fff6c2', 'lit', 0.6, 1.0)],
    ),
    'frost_sword': sword(
        {'ramp': ['#2b5a8a', '#5c97cc', '#97c9f0', '#cdeafd', '#ffffff'], 'w': 1.6, 'w_mid': 1.45},
        {'ramp': ['#5a7fa8', '#a9d2f2', '#eef8ff'], 'style': 'crescent', 'span': 3.6},
        {'ramp': ['#26344a', '#3e5470', '#5a7494']},
        pommel={'gem': '#bfeaff'},
        deco=[('sparkles', '#ffffff', 4), ('edge', '#e8f7ff', 'both', 0.75, 1.0)],
    ),
    'wind_sword': sword(
        {'ramp': ['#3f7a74', '#79b8ae', '#b5e6dc', '#e2fbf5', '#ffffff'], 'w': 1.0, 'w_mid': 0.9, 'curve': -1.3},
        {'ramp': ['#5e8a84', '#a7d6cc', '#ecfffa'], 'style': 'crescent', 'span': 2.8, 'bend': 1.1},
        {'ramp': ['#2c3c3a', '#46605c', '#6a8a84']},
        deco=[('sheen', '#ffffff', 6.0, 1.0)],
    ),
    'earth_sword': sword(
        {'ramp': ['#3c3833', '#67615a', '#8d867c', '#b3aca1', '#d3cdc2'], 'w': 2.6, 'w_mid': 2.75, 'profile': 'broad', 'tip': 2.4},
        {'ramp': ['#3a3733', '#6a655e', '#9a948a'], 'style': 'block', 'span': 3.9, 'thick': 1.5},
        {'ramp': ['#2a2420', '#4a3e34', '#6a5a4a']},
        deco=[('specks', ['#f0a032', '#ffcf5a', '#5a8f3c'], 0.14), ('cracks', '#2e2a26', 3)],
    ),
    'tidal_sword': sword(
        {'ramp': ['#0f4a5a', '#1d7f8f', '#3fb4b8', '#8ee6dc', '#d9fff6'], 'w': 1.65, 'wave': (1.0, 3)},
        {'ramp': ['#9a3b3b', '#e0726a', '#ffb3a3'], 'style': 'horns', 'span': 3.5, 'gem': '#5ad7ff'},
        {'ramp': ['#1c3a36', '#2f5e56', '#4a847a']},
        deco=[('edge', '#e9fffb', 'lit'), ('sparkles', '#ffffff', 3)],
    ),
    'nature_sword': sword(
        {'ramp': ['#2c5a1d', '#4f8f2e', '#7fbf45', '#b6e36e', '#e6ffad'], 'w': 1.45, 'w_mid': 2.0, 'profile': 'leaf', 'fuller': '#3f7a26'},
        {'ramp': ['#4a2e18', '#7a5230', '#a87a4c'], 'style': 'horns', 'span': 3.4},
        {'ramp': ['#3a2414', '#5a3a20', '#7a5430']},
        deco=[('vine', '#3a8a2a', '#9ee05a', 3.4, 0.0, 0.55)],
    ),
    'shadow_sword': sword(
        {'ramp': ['#120c1c', '#2a1d3f', '#46306b', '#7a54b8', '#b48cff'], 'w': 1.05, 'w_mid': 0.9, 'curve': 0.7},
        {'ramp': ['#1c1628', '#3c3054', '#665482'], 'style': 'horns', 'span': 3.2, 'gem': '#b06bff'},
        {'ramp': ['#0e0b12', '#1e1828', '#2e2640']},
        pommel={'gem': '#9b5cff'},
        deco=[('edge', '#c9a6ff', 'lit')],
    ),
    'crystal_sword': sword(
        {'ramp': ['#5a3f8f', '#8a66c9', '#b79be8', '#dccbff', '#ffffff'], 'w': 1.75, 'profile': 'serrated', 'teeth': 0.55, 'wave': (1.0, 3)},
        {'ramp': ['#4a3878', '#8a72c9', '#cbbcff'], 'style': 'wings', 'span': 3.3, 'gem': '#ffffff'},
        {'ramp': ['#241a36', '#3a2c56', '#544078']},
        deco=[('sheen', '#ffffff', 4.0, 0.9), ('sparkles', '#ffffff', 3)],
    ),
    'void_sword': sword(
        {'ramp': ['#120a24', '#2a1650', '#43287a', '#6a46ad', '#9a7ad8'], 'w': 1.7},
        {'ramp': ['#1c1c2c', '#40405a', '#6c6c8c'], 'style': 'horns', 'span': 3.7, 'gem': '#3cf0b4'},
        {'ramp': ['#0e0c14', '#1e1a2a', '#302a42']},
        deco=[('sparkles', '#e8e0ff', 6, 0.05, 0.95), ('dots', '#56f0ff', 4.2, (-0.15, 0.2)), ('edge', '#7cf6ff', 'lit', 0.8, 1.0)],
    ),
    'solar_sword': sword(
        {'ramp': ['#8a5212', '#d18a1e', '#f5c04a', '#ffe38f', '#fffbe0'], 'w': 1.75, 'w_mid': 1.6},
        {'ramp': ['#a0661a', '#f0b23a', '#fff0a8'], 'style': 'disc', 'span': 4.4, 'thick': 2.4, 'at': 9.4, 'gem': '#ff6a1a'},
        {'ramp': ['#5a3410', '#8a5a1e', '#b88430']},
        pommel={'gem': '#fff6c0'},
        deco=[('edge', '#ffffff', 'lit'), ('sparkles', '#ffffff', 3)],
    ),
    'gravity_sword': sword(
        {'ramp': ['#22222c', '#3e3e4e', '#5c5c72', '#868aa4', '#b4b8d2'], 'w': 2.15, 'w_mid': 2.3, 'profile': 'broad'},
        {'ramp': ['#26263a', '#4e4e68', '#7e7ea0'], 'style': 'block', 'span': 3.6, 'gem': '#a66bff'},
        {'ramp': ['#16141c', '#2a2634', '#3e384e']},
        deco=[('dots', '#b07bff', 3.1, (-0.25, 0.25)), ('specks', ['#7a4bd6'], 0.06)],
    ),
    'poison_sword': sword(
        {'ramp': ['#3f5a10', '#6e9a1c', '#a2d136', '#d0f56a', '#f4ffc0'], 'w': 1.5, 'w_mid': 1.35, 'curve': 0.5},
        {'ramp': BONE, 'style': 'horns', 'span': 3.4},
        {'ramp': ['#26301a', '#3c4a26', '#56683a']},
        pommel={'ramp': BONE, 'gem': '#9cff3a'},
        deco=[('drips', '#8cf02a', 3, 2), ('specks', ['#5a8a10'], 0.08)],
    ),
    'time_sword': sword(
        {'ramp': ['#6a4a1e', '#a37a3a', '#d8b06a', '#f0d6a0', '#fff6dc'], 'w': 1.6, 'fuller': '#5ac8ff'},
        {'ramp': ['#6a4316', '#c08a3a', '#f5d58a'], 'style': 'disc', 'span': 3.3, 'thick': 1.9, 'gem': '#5ac8ff'},
        {'ramp': ['#2e1e12', '#4e341e', '#6e4c2e']},
        deco=[('dots', '#ffffff', 4.4, (-0.1, 0.25)), ('edge', '#fff2c8', 'lit')],
    ),
    'storm_sword': sword(
        {'ramp': ['#2e3e5a', '#4f6b8f', '#7e9bc0', '#b8d0ea', '#eaf4ff'], 'w': 1.6},
        {'ramp': ['#3a4252', '#7a8496', '#c6cfdc'], 'style': 'wings', 'span': 3.4, 'gem': '#58e8ff'},
        {'ramp': ['#3a2416', '#5e3b24', '#835536']},
        deco=[('specks', ['#58e8ff', '#c8fbff'], 0.16), ('zigzag', '#7ff0ff', 0.45, 3.4, 0.5, 0.95)],
    ),
    'soul_sword': sword(
        {'ramp': ['#1e4a5a', '#3a8296', '#6ac3d6', '#a8ecf5', '#e8fdff'], 'w': 1.5},
        {'ramp': BONE, 'style': 'horns', 'span': 3.3},
        {'ramp': ['#20242c', '#363c4a', '#4c5468']},
        pommel={'ramp': BONE, 'gem': '#5ae8ff'},
        deco=[('flames', ['#3fd8ff', '#9ff4ff']), ('sparkles', '#ffffff', 2), ('embers', ['#5ae8ff', '#c8fbff'], 3)],
    ),
    'blood_sword': sword(
        {'ramp': ['#4a070e', '#8a1020', '#c8253a', '#ec5a6a', '#ffb3ba'], 'w': 1.6, 'fuller': '#5a0a12'},
        {'ramp': ['#2c1a20', '#583840', '#8a626e'], 'style': 'horns', 'span': 3.5, 'gem': '#ff2a3a'},
        {'ramp': ['#1a1012', '#2e1c20', '#442a30']},
        deco=[('drips', '#b3101e', 3, 2), ('edge', '#ff8a96', 'lit')],
    ),
    'echo_sword': sword(
        {'ramp': ['#06323a', '#0b5a64', '#11898f', '#3fd0cc', '#b8fff6'], 'w': 1.7, 'fuller': '#032228'},
        {'ramp': ['#0e2026', '#24444e', '#3e6e7a'], 'style': 'horns', 'span': 3.7, 'bend': 0.9, 'gem': '#29dfeb'},
        {'ramp': ['#0a1216', '#16242a', '#24383e']},
        deco=[('dots', '#5ff7f0', 2.6, (-0.15, 0.2)), ('edge', '#9ffcf2', 'lit', 0.5, 1.0)],
    ),
    'dragon_sword': sword(
        {'ramp': ['#2e0e46', '#5a1e82', '#8a37b8', '#bb6ae6', '#ecc2ff'], 'w': 1.8, 'w_mid': 1.6, 'profile': 'serrated', 'teeth': 0.6},
        {'ramp': GOLD, 'style': 'wings', 'span': 4.0, 'bend': 1.0, 'thick': 1.4, 'gem': '#ff4fd8'},
        {'ramp': ['#1e1028', '#3a1e4a', '#56306a']},
        pommel={'gem': '#ff4fd8'},
        deco=[('edge', '#f6d8ff', 'lit'), ('stripes', '#3a0f5a', 2.4, 0.5, 0.1, 0.7)],
    ),

    # ------------------------------------------------------------------ v3 swords
    'hive_sword': sword(
        {'ramp': ['#7a4a06', '#c48212', '#f0b72e', '#ffd968', '#fff2b8'], 'w': 1.6},
        {'ramp': ['#3a2a0e', '#7a5a1c', '#c4962e'], 'style': 'block', 'span': 3.3, 'gem': '#ffcf2a'},
        {'ramp': ['#1a1408', '#3a2c10', '#5a4418']},
        deco=[('hex', '#9a5c08'), ('stripes', '#2a1c06', 3.6, 0.7, 0.62, 0.86), ('drips', '#ffb21a', 2, 2)],
    ),
    'sandstorm_sword': sword(
        {'ramp': ['#7a5a32', '#b08a52', '#d8b880', '#f0dcae', '#fff6dc'], 'w': 1.55, 'w_mid': 1.85, 'curve': 1.6, 'profile': 'taper', 'w_end': 1.85},
        {'ramp': GOLD, 'style': 'crescent', 'span': 3.2, 'bend': 1.0, 'gem': '#3ad0c8'},
        {'ramp': ['#4a2e14', '#7a5028', '#a8743e']},
        pommel={'gem': '#3ad0c8'},
        deco=[('specks', ['#c49a5a', '#fff0c8'], 0.12), ('edge', '#fffaea', 'lit')],
    ),
    'bone_sword': sword(
        {'ramp': ['#7a705c', '#b0a68c', '#d6cdb4', '#ece6d4', '#fffcf0'], 'w': 1.7, 'profile': 'serrated', 'teeth': 0.8},
        {'ramp': BONE, 'style': 'horns', 'span': 3.8, 'bend': 1.0, 'thick': 1.5, 'gem': '#1e1a14'},
        {'ramp': ['#3a3428', '#5a5240', '#7a705a']},
        pommel={'ramp': BONE, 'gem': '#1e1a14'},
        deco=[('cracks', '#8a806a', 3), ('stripes', '#9a907a', 4.0, 0.5, 0.15, 0.8)],
    ),
    'lunar_sword': sword(
        {'ramp': ['#2a3460', '#4c5c9a', '#8a9ad0', '#c8d2f5', '#ffffff'], 'w': 1.5, 'curve': -1.5},
        {'ramp': SILVER, 'style': 'crescent', 'span': 3.8, 'bend': 1.4, 'gem': '#bfe0ff'},
        {'ramp': ['#141a30', '#242e50', '#38446e']},
        pommel={'ramp': SILVER, 'gem': '#ffffff'},
        deco=[('edge', '#ffffff', 'lit'), ('sparkles', '#e8f0ff', 4), ('dots', '#9fd4ff', 5.0, (-0.1, 0.2))],
    ),
    'redstone_sword': sword(
        {'ramp': ['#1c1a1e', '#343038', '#4e4852', '#6e6874', '#9a94a0'], 'w': 1.65},
        {'ramp': ['#4a4a4a', '#8a8a8a', '#c8c8c8'], 'style': 'block', 'span': 3.4, 'gem': '#ff2a1a'},
        {'ramp': ['#1e1a1c', '#3a3236', '#524a4e']},
        pommel={'ramp': ['#6a0e08', '#c41e12', '#ff5a3a'], 'gem': '#ffb0a0'},
        deco=[('circuit', '#d11a10', '#ff7a5a'), ('edge', '#c8c2cc', 'lit', 0.85, 1.0)],
    ),
    'mirror_sword': sword(
        {'ramp': ['#5a6a7e', '#9aa8ba', '#cfd8e4', '#eef3f9', '#ffffff'], 'w': 1.6},
        {'ramp': ['#6a8aa8', '#b8d4ec', '#f4fbff'], 'style': 'wings', 'span': 3.4, 'gem': '#c8a6ff'},
        {'ramp': ['#262c36', '#3e4654', '#566070']},
        pommel={'ramp': SILVER, 'gem': '#c8a6ff'},
        deco=[('sheen', '#ffffff', 4.2, 1.1), ('edge', '#8a7ad8', 'dark', 0.1, 0.9)],
    ),
    'starfall_sword': sword(
        {'ramp': ['#0b1236', '#18245e', '#26398a', '#3f5ac0', '#7c9cf0'], 'w': 1.7, 'fuller': '#101a48'},
        {'ramp': GOLD, 'style': 'wings', 'span': 3.9, 'bend': 0.9, 'gem': '#7cd8ff'},
        {'ramp': ['#141a36', '#242e5a', '#364480']},
        pommel={'ramp': GOLD, 'gem': '#ffffff'},
        deco=[('sparkles', '#ffffff', 6, 0.05, 0.95), ('sparkles', '#ffe58a', 3, 0.1, 0.9), ('edge', '#bcd2ff', 'lit')],
    ),
    'rune_sword': sword(
        {'ramp': ['#141e3a', '#22325e', '#34497e', '#4e68a4', '#7c98cc'], 'w': 1.65},
        {'ramp': SILVER, 'style': 'block', 'span': 3.5, 'gem': '#3ff0ff'},
        {'ramp': ['#16182a', '#262a44', '#383e60']},
        pommel={'ramp': SILVER, 'gem': '#3ff0ff'},
        deco=[('runes', '#4ff2ff', 3.2), ('edge', '#9ad8ff', 'lit', 0.7, 1.0)],
    ),
    'phoenix_sword': sword(
        {'ramp': ['#7a1806', '#c43a0e', '#f07a1e', '#ffbe3e', '#fff0a6'], 'w': 1.7, 'w_mid': 1.55, 'profile': 'serrated', 'teeth': 0.7},
        {'ramp': ['#a8380e', '#ff8a2a', '#ffe27a'], 'style': 'wings', 'span': 4.2, 'bend': 1.2, 'thick': 1.5, 'gem': '#ffffff'},
        {'ramp': ['#3a120a', '#6a2210', '#8e3a1a']},
        pommel={'ramp': GOLD, 'gem': '#ff5a1a'},
        deco=[('gradient', ['#c41e0a', '#ff6a14', '#ffb02e', '#ffe58a'], 0.0, 1.0, 0.6), ('flames', ['#ffe27a', '#ff8a2a']), ('sparkles', '#ffffff', 2), ('embers', ['#ffe27a', '#ff8a2a'], 3)],
    ),
    'chaos_sword': sword(
        {'ramp': ['#0e0a12', '#221a2a', '#3a2c46', '#5a4470', '#8a6aa8'], 'w': 1.75, 'profile': 'serrated', 'teeth': 0.55, 'wave': (0.3, 5)},
        {'ramp': ['#2a0a26', '#6a1a5e', '#d83aa8'], 'style': 'horns', 'span': 3.8, 'bend': 1.1, 'gem': '#ff2a6a'},
        {'ramp': ['#120a10', '#26142a', '#3c2244']},
        pommel={'ramp': ['#2a0a26', '#6a1a5e', '#d83aa8'], 'gem': '#3affd0'},
        deco=[('split', '#c4208a'), ('glitch', ['#3affd0', '#ff2a6a', '#ffffff'], 7), ('edge', '#ff6ad0', 'lit', 0.5, 1.0)],
    ),
}
