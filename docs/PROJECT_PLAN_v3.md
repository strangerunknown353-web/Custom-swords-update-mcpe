# Custom Swords v3.0.0 — Project Plan

**From:** v2.0.0 (20 swords, 121 powers)
**To:** v3.0.0 (30 swords, about 180 powers, plus new systems)
**Target:** Minecraft Bedrock 1.21.120+, `@minecraft/server` 2.0.0, `@minecraft/server-ui` 2.0.0

---

## How abilities work (kept the same in v3)

Every sword keeps the v2 **multi-ability system**:

- **Actives** (`activation: 'use'`): tap **crouch** to switch to the next one, press **use** (right-click or hold) to cast the selected one. The choice is saved per player and per sword.
- **One passive** (`activation: 'attack'`): always on, and triggers when your hit lands.
- Each rarity has a maximum number of actives:

| Rarity | Colour | Max actives | + Passive |
|---|---|---|---|
| Uncommon | §a green | 3 | 1 |
| Rare | §9 blue | 4 | 1 |
| Epic | §d purple | 5 | 1 |
| Legendary | §6 gold | 6 | 1 |
| Mythic | §c red | 7 | 1 |

All 10 new swords use their full allowance. Abilities marked **NEW** are new ability modules written for v3. The rest reuse v2 modules (beam, burst, nova, blink, leap, repulse, bolster, chain, rift, crush, ward, surge, tempo, …) with their own numbers, visuals and effects.

---

## The 5 steps

| Step | Work | Output |
|---|---|---|
| **1. Audit & design** *(this step)* | Unpack v2, review the code and textures, design 10 swords and their full kits, and plan the new features | This document, v2 baseline committed |
| **2. Ability engine + swords 1–5** | Write the NEW ability modules, register them, and build Hive, Sandstorm, Bone, Lunar and Redstone (scripts, item JSON, recipes, lang) | Working BP code for 25 swords |
| **3. Swords 6–10 + new systems** | Build Mirror, Starfall, Rune, Phoenix and Chaos. Add Mastery, Awakening, the new materials, Guide Book v3, Settings, item lore and admin commands | Working BP code for 30 swords and all features |
| **4. Texture remaster** | Redraw all 20 existing textures and draw the 10 new sword textures, the material textures and new pack icons | RP textures, before/after sheet |
| **5. Release 3.0.0** | Bump versions, validate all JSON and scripts, package the files and make 2 images | `.mcaddon`, `_BP.mcpack`, `_RP.mcpack`, 2 PNGs |

---

## The 10 new swords

### 1. Hive Sword — Uncommon §a
*"Hums faintly. Something inside it is still working."*
Damage 6 (7 effective) · Durability 500 · Repair: Honeycomb
Recipe: Honeycomb ×2, Honey Bottle, Iron Ingot, Stick

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Swarm Sting** | NEW `swarm` | Releases 5 stinging bees that home onto up to 3 enemies within 8 blocks. Each sting deals 1.5 and applies Poison I for 3s |
| A2 | Honey Trap | entangle | Sticky 3-block pool: Slowness III for 4s, no jumping |
| A3 | Royal Jelly | bolster | Heals 4 and gives Regeneration II for 5s |
| P | **Pollinate** | NEW passive | Every 4th hit heals you 1 HP and gives the target Poison for 2s |

### 2. Sandstorm Sword — Rare §9
*"Carries a desert in its fuller. Shake it and the desert comes out."*
Damage 6 (7) · Durability 900 · Repair: Sandstone
Recipe: Sand ×2, Cactus, Gold Ingot, Blaze Rod

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Sandstorm** | NEW `vortex` | A 3s whirlwind around you (radius 4): Blindness, Slowness II and 1 damage every 0.5s |
| A2 | Quicksand | rift | Opens a sink 10 blocks away: Slowness IV, pulls enemies in |
| A3 | Dune Dash | leap | Fast, low leap forward that kicks up sand |
| A4 | Mirage Step | blink | Short blink, then 2s of Invisibility |
| P | **Abrasion** | NEW passive | 25% chance to blind for 2s. Blinded targets take +1 damage |

### 3. Bone Sword — Rare §9
*"Carved from something big enough that nobody asks what."*
Damage 7 (8) · Durability 850 · Repair: Bone Block
Recipe: Bone Block ×2, Skull (any), Iron Ingot, Bone

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Bone Spikes** | NEW `spike_line` | A line of spikes erupts 8 blocks forward, deals 5 damage and launches targets upward |
| A2 | Marrow Shatter | crush | Heavy slam, Weakness II and Slowness |
| A3 | Rattle | repulse | Terrifying rattle that knocks enemies away and gives Weakness |
| A4 | Grave Ward | bolster | Resistance I and 4 absorption hearts |
| P | **Bonebreaker** | NEW passive | +1 damage for each armour piece the target wears (max +3) |

### 4. Lunar Sword — Epic §d
*"Brightest when the sky is darkest."*
Damage 7 (8) · Durability 1200 · Repair: Phantom Membrane
Recipe: Phantom Membrane ×2, Glowstone, Diamond, Quartz Block

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Crescent Wave** | NEW `crescent` | Sweeps a crescent of moonlight in a 120° cone up to 8 blocks: 6 damage |
| A2 | Moonbeam | beam | A piercing beam (16 range) that deals 7 damage |
| A3 | Eclipse | nova | Darkness and Blindness on enemies around you |
| A4 | Lunar Leap | leap | High leap, then Slow Falling |
| A5 | Moonlit Veil | bolster | Invisibility, Night Vision and Speed I |
| P | **Moon Phase** | NEW passive | Bonus damage at night depending on the real moon phase: full moon +3, new moon +0. All abilities deal +25% at night |

### 5. Redstone Sword — Epic §d
*"Every swing closes a circuit."*
Damage 7 (8) · Durability 1100 · Repair: Redstone Block
Recipe: Redstone Block ×2, Repeater, Comparator, Diamond, Iron Ingot

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Overcharge** | NEW `capacitor` | Releases all stored charge as an area pulse. Damage is 2 plus 1 for every charge (up to 12) |
| A2 | **Tripwire** | NEW `trap` | Arms an invisible trap at the targeted block for 30s. The first enemy to step in is hit by a 6-damage burst and Slowness |
| A3 | Piston Punch | repulse | Strong cone knockback |
| A4 | Signal Chain | chain | Arcs between 4 enemies |
| A5 | Repeater | tempo | Haste II and Speed I for 8s |
| P | **Conductor** | NEW passive | Each hit stores 1 charge (max 10), shown on the action bar |

### 6. Mirror Sword — Epic §d
*"It shows the enemy exactly what they are about to do — to themselves."*
Damage 7 (8) · Durability 1000 · Repair: Glass
Recipe: Glass Pane ×2, Amethyst Shard, Diamond, Quartz

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Reflect** | NEW `reflect` | For 3s, 60% of melee damage you take is sent back to the attacker |
| A2 | Shatterglass | burst | A ring of glass shards (5 damage) |
| A3 | Mirror Image | blink | Blink backward, gain Invisibility, and leave nearby enemies confused (Nausea, Slowness) |
| A4 | Prism Beam | beam | A beam that hits up to 4 enemies in a line |
| A5 | Glass Ward | ward | Short Resistance II bubble |
| P | **Refraction** | NEW passive | 20% chance the hit also strikes a second nearby enemy for half damage |

### 7. Starfall Sword — Legendary §6
*"Each star on the blade is a promise. The sky keeps it."*
Damage 8 (9) · Durability 1500 · Repair: Glowstone
Recipe: Ancient Sword Core, Glowstone ×2, Diamond Block, End Rod

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Meteor** | NEW `meteor` | Up to 24 blocks away, a meteor falls after a 1s warning trail: 10 damage in a 4-block radius, sets targets on fire |
| A2 | **Meteor Shower** | NEW `meteor` (multi) | 5 small meteors scattered around the target point (4 damage each) |
| A3 | Constellation | chain | Starlight links 5 enemies |
| A4 | Comet Dash | blink | 8-block dash that deals damage where you land |
| A5 | Supernova | nova | A large blast around you |
| A6 | Astral Shield | bolster | Absorption II and Resistance I |
| P | **Stardust** | NEW passive | Hits mark the target for 5s. Abilities deal +3 to marked targets |

### 8. Rune Sword — Legendary §6
*"Written, not forged. Read it aloud at your peril."*
Damage 8 (9) · Durability 1400 · Repair: Lapis Block
Recipe: Ancient Sword Core, Lapis Block ×2, Enchanted Book, Amethyst Shard

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Rune of Binding** | NEW `glyph` | Draws a rune circle at the targeted point for 6s. Enemies inside are rooted and take 1 damage per second |
| A2 | **Rune of Flame** | NEW `glyph` | Fire rune: sets enemies on fire, 1.5 damage per second |
| A3 | **Rune of Frost** | NEW `glyph` | Frost rune: Slowness III and Mining Fatigue |
| A4 | Arcane Missiles | `swarm` | 6 homing arcane bolts |
| A5 | Spell Surge | surge | Arcane shockwave that knocks enemies back |
| A6 | Mana Shield | ward | Absorbs the next hits |
| P | **Spellweave** | NEW passive | Casting any active makes your next 2 melee hits deal +3 magic damage |

### 9. Phoenix Sword — Mythic §c
*"It has died more times than you have. It always comes back."*
Damage 9 (10) · Durability 2000 · Repair: Blaze Rod
Recipe: Mythic Shard, Ancient Sword Core, Blaze Rod ×2, Totem of Undying

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Blazing Rebirth** | NEW `rebirth` | Arms a blessing for 60s. If your health drops below 4 HP, you are healed to 50%, get Resistance III for 3s and send out a fire blast. 5 minute cooldown |
| A2 | Phoenix Dive | leap | Fiery landing burst |
| A3 | Firewing Slash | `crescent` | Fire crescent that ignites enemies |
| A4 | Cinder Storm | `vortex` | Whirlwind of fire |
| A5 | Rising Flame | nova | Fire blast around you |
| A6 | Sunfire Beam | beam | A burning beam |
| A7 | Healing Flames | bolster | Heals 8 and gives Fire Resistance |
| P | **Ashen Heart** | NEW passive | Below 30% HP, your hits set the target on fire and heal you 1 |

### 10. Chaos Sword — Mythic §c
*"No two swings agree on what it is."*
Damage 9 (10) · Durability 2000 · Repair: Crying Obsidian
Recipe: Mythic Shard, Ancient Sword Core, Crying Obsidian ×2, Echo Shard

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Chaos Roll** | NEW `chaos` | Casts a random active ability from any other sword in the collection, at full power |
| A2 | Entropy Rift | rift | A rift that applies a random harmful effect |
| A3 | Wild Beam | beam + random | A beam with a random element (fire, frost, poison or wither) |
| A4 | Fracture | blink | Blink a random distance, 4 to 10 blocks |
| A5 | Unstable Nova | nova + random | A nova with a random set of effects |
| A6 | Pandemonium | repulse | Throws enemies in random directions |
| A7 | Coinflip Ward | bolster + random | A random buff set (Strength, Speed, Resistance or Regeneration) |
| P | **Discord** | NEW passive | Every hit applies a random negative effect for 2s |

**New ability modules (about 19):** `swarm`, `vortex`, `spike_line`, `crescent`, `capacitor`, `trap`, `reflect`, `meteor`, `glyph`, `rebirth`, `chaos`, plus the passives pollinate, abrasion, bonebreaker, moon_phase, conductor, refraction, stardust, spellweave, ashen_heart and discord.

---

## New features ("many things")

1. **Sword Mastery.** Every sword levels from 1 to 5 by getting kills with it. Each level gives −5% cooldowns and +0.5 ability damage. Level 5 unlocks a "Master" title and a faint particle aura while you hold the sword. Progress is saved per player in dynamic properties.
2. **Awakening.** Hits fill a Resonance meter (0–100%). When it is full, your next cast is **Awakened**: ×1.5 damage, bigger radius and no cooldown. The meter shows on the action bar.
3. **New materials:**
   - *Elemental Essence*: 4% drop from mobs killed with a custom sword.
   - *Ancient Sword Core*: crafted from 4 Essences, Netherite Scrap and a Diamond. Used for Legendary and Mythic recipes.
   - *Mythic Shard*: dropped by bosses (Wither, Ender Dragon, Warden, Elder Guardian). Needed for Phoenix and Chaos.
4. **Item lore tooltips.** Each sword shows its rarity, damage, ability list and your mastery level under its name.
5. **Guide Book v3.** Pages for all 30 swords, plus a Mastery page, a Collection Tracker (which swords you have held, X/30) and a "What's new in 3.0" page.
6. **Player Settings** (in the guide book): particle density (Low/Normal/High), action-bar HUD on or off, and ability-switch hints on or off.
7. **Milestone toasts.** Title popups for your first Epic, Legendary and Mythic swords, the first Mastery 5 and collecting all 30.
8. **Admin tools** (`/scriptevent`): `custom_swords:give_all`, `custom_swords:mastery <level>`, `custom_swords:reset_mastery`, `custom_swords:charge_awaken`.
9. **Balance pass.** The new swords are checked against v2 damage and cooldown ranges for their rarity, and the existing validator rules must pass.

---

## Texture remaster (Step 4)

Problems in v2: the blades use flat 2–3 tone fills, outlines are uneven, there is almost no rim light or specular highlight, and some silhouettes are thin or plain (Wind, Shadow, Earth, Gravity, Storm). A before sheet is in `docs/v2_textures_before.png`.

The plan, keeping the 32×32 size and the 45° layout:

- 1px dark, hue-shifted outline. No pure black.
- 4–5 tone ramps per material, lit from the top-left: dark edge, base, mid, highlight, specular.
- A centre ridge (fuller) line and a bright tip glint on every blade.
- Hand-shaded guards and grips, and grip wrap patterns.
- Theme details: rune glyphs, gem sockets, star sparkles, cracks, drips and veins.
- Each sword keeps its identity and colour so players still recognise it.
- New textures for the 10 swords, the 3 materials, a refreshed guide book, and new BP/RP pack icons.

---

## Release (Step 5)

- Packs, modules and `CONFIG.version` go to `3.0.0`. **The UUIDs stay the same**, so existing worlds update in place and keep their swords.
- Pack description: "30 swords, about 180 powers".
- Files: `CustomSwords-v3.0.0.mcaddon`, `CustomSwords-v3.0.0_BP.mcpack`, `CustomSwords-v3.0.0_RP.mcpack`.
- Images: (1) a promo banner with all 30 swords, (2) a "New in 3.0" showcase of the 10 new swords with names, rarity and their signature abilities.

## Known limits

- No custom audio files. Sounds use vanilla sound events, as in v2.
- Item icons can't be animated in Bedrock without attachables, so glow is painted into the textures.
- Abilities never break or place blocks (a v2 design rule). Traps and runes are script-tracked locations with particles.
