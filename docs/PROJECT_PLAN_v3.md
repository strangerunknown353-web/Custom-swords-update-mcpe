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
| **1. Audit & design** ✅ | Unpack v2, review the code and textures, design 10 swords and their full kits, and plan the new features | This document, v2 baseline committed |
| **2. Ability engine + swords 1–5** ✅ | Write the NEW ability modules, register them, and build Hive, Sandstorm, Bone, Lunar and Redstone (scripts, item JSON, recipes, lang) | Working BP code for 25 swords |
| **3. Swords 6–10 + new systems** ✅ | Build Mirror, Starfall, Rune, Phoenix and Chaos. Add Mastery, Awakening, the new materials, Guide Book v3, Settings, item lore and admin commands | Working BP code for 30 swords and all features |
| **4. Texture remaster** ✅ | Redraw all 20 existing textures and draw the 10 new sword textures, the material textures and new pack icons | RP textures, before/after sheet |
| **5. Release 3.0.0** ✅ | Bump versions, validate all JSON and scripts, package the files and make 2 images | `.mcaddon`, `_BP.mcpack`, `_RP.mcpack`, 2 PNGs |

---

## The 10 new swords

### 1. Hive Sword — Uncommon §a ✅ *built in Step 2*
*"Hums faintly. Something inside it is still working."*
Damage 5 (6 effective) · Durability 560 · Repair: Honeycomb
Recipe: Honey Bottle / Honeycomb, Iron Ingot, Honeycomb / Stick

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Swarm Sting** | NEW `swarm` | 5 homing stings split between up to 3 enemies within 8 blocks. 1.5 damage each, plus Poison |
| A2 | Honey Trap | entangle | Sticky honey around you (5 blocks): Slowness III and Mining Fatigue, and heals you for each enemy caught |
| A3 | Royal Jelly | bolster | Heals 4 and gives Regeneration II for 5s |
| P | **Pollinate** | NEW `pollinate` | Every 4th hit heals you 1 and poisons the target |

### 2. Sandstorm Sword — Rare §9 ✅ *built in Step 2*
*"Carries a desert in its fuller. Shake it and the desert comes out."*
Damage 6 (7) · Durability 900 · Repair: Sandstone
Recipe: Sand, Cactus, Sand / Gold Ingot / Blaze Rod

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Sandstorm** | NEW `vortex` | A 3s whirlwind that follows you (radius 4). 1 damage per pulse, Blindness and Slowness II, and it slowly drags enemies in |
| A2 | Quicksand | rift | A sinkhole up to 10 blocks away: pulls enemies in, Slowness IV |
| A3 | Dune Dash | leap | Long, low leap forward |
| A4 | Mirage | bolster | Invisibility and Speed II for 4s |
| P | **Abrasion** | NEW `abrasion` | 25% chance to blind. Blinded targets take +1 damage |

### 3. Bone Sword — Rare §9 ✅ *built in Step 2*
*"Carved from something big enough that nobody asks what."*
Damage 6 (7) · Durability 850 · Repair: Bone Block
Recipe: Skeleton Skull / Bone Block, Iron Ingot, Bone Block / Bone

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Bone Spikes** | NEW `spike_line` | Spikes erupt block by block along the ground for 8 blocks. 5 damage, launches enemies up |
| A2 | Marrow Shatter | burst | Bone-splinter blast around you: 6 damage, Weakness II |
| A3 | Rattle | repulse | Throws enemies away, with Weakness and Slowness |
| A4 | Grave Ward | bolster | Resistance I for 8s and 4 absorption hearts |
| P | **Bonebreaker** | NEW `bonebreaker` | +1 damage per armour piece the target wears (max +3) |

### 4. Lunar Sword — Epic §d ✅ *built in Step 2*
*"Brightest when the sky is darkest."*
Damage 7 (8) · Durability 1200 · Repair: Phantom Membrane
Recipe: Phantom Membrane, Glowstone, Phantom Membrane / Diamond / Quartz Block

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Crescent Wave** | NEW `crescent` | An expanding crescent sweeps 8 blocks in a 120° arc and hits each enemy as it passes. 6 damage, **+25% at night** |
| A2 | Moonbeam | beam | Piercing beam (16 blocks): 7 damage, Weakness |
| A3 | Eclipse | nova | Darkness and Blindness on enemies around you |
| A4 | Lunar Leap | leap | High, floating leap |
| A5 | Moonlit Veil | bolster | Invisibility and Speed for 8s, Night Vision for 20s |
| P | **Moon Phase** | NEW `moon_phase` | At night, bonus damage from the real moon phase: full moon +3 down to new moon +0. Also Weakness |

### 5. Redstone Sword — Epic §d ✅ *built in Step 2*
*"Every swing closes a circuit."*
Damage 7 (8) · Durability 1100 · Repair: Redstone Block
Recipe: Redstone Block, Diamond, Redstone Block / Repeater / Comparator

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Overcharge** | NEW `capacitor` | Releases all stored charge around you: 2 + 1 damage per charge (max 12). Won't fire, and keeps the charge, if nothing is in range |
| A2 | **Tripwire** | NEW `trap` | A hidden trap where you look, armed for 30s (max 2 at once). The first enemy to step on it sets off a 6-damage blast with Slowness III |
| A3 | Piston Punch | repulse | A cone shove with very strong knockback, 4 damage |
| A4 | Signal Chain | chain | Jumps between up to 5 enemies, 6 damage |
| A5 | Repeater | bolster | Haste II and Speed I for 8s |
| P | **Conductor** | NEW `conductor` | Every hit stores 1 charge (max 10), shown as a bar on the action bar |

### 6. Mirror Sword — Epic §d ✅ *built in Step 3*
*"It shows the enemy exactly what they are about to do — to themselves."*
Damage 7 (8) · Durability 1000 · Repair: Glass
Recipe: Glass Pane ×2, Amethyst Shard, Diamond, Quartz

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Reflect** | NEW `reflect` | For 3s, 60% of melee damage you take is sent back to the attacker |
| A2 | Shatterglass | burst | A ring of glass shards (5 damage) |
| A3 | Mirror Step | blink | Flash 7 blocks forward and dazzle enemies where you land (Nausea, Slowness) |
| A4 | Prism Beam | beam | A beam that hits up to 4 enemies in a line |
| A5 | Glass Ward | bolster | Resistance II for 5s and absorption |
| P | **Refraction** | NEW passive | 20% chance the hit also strikes a second nearby enemy for half damage |

### 7. Starfall Sword — Legendary §6 ✅ *built in Step 3*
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
| P | **Stardust** | NEW `stardust` | Each hit places a star on the target. The 3rd star detonates for +5 damage |

### 8. Rune Sword — Legendary §6 ✅ *built in Step 3*
*"Written, not forged. Read it aloud at your peril."*
Damage 8 (9) · Durability 1400 · Repair: Lapis Block
Recipe: Ancient Sword Core / Lapis Block, Book, Lapis Block / Amethyst Shard

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Rune of Binding** | NEW `glyph` | Draws a rune circle at the targeted point for 6s. Enemies inside are rooted and take 1 damage per second |
| A2 | **Rune of Flame** | NEW `glyph` | Fire rune: sets enemies on fire, 1.5 damage per second |
| A3 | **Rune of Frost** | NEW `glyph` | Frost rune: Slowness III and Mining Fatigue |
| A4 | Arcane Missiles | `swarm` | 6 homing arcane bolts |
| A5 | Arcane Shockwave | repulse | Arcane wave that knocks enemies back, 4 damage |
| A6 | Mana Shield | ward | Absorbs the next hits |
| P | **Spellweave** | NEW passive | Casting any active makes your next 2 melee hits deal +3 magic damage |

### 9. Phoenix Sword — Mythic §c ✅ *built in Step 3*
*"It has died more times than you have. It always comes back."*
Damage 9 (10) · Durability 2000 · Repair: Blaze Rod
Recipe: Mythic Shard, Ancient Sword Core, Blaze Rod ×2, Totem of Undying

| # | Ability | Type | Effect |
|---|---|---|---|
| A1 | **Blazing Rebirth** | NEW `rebirth` | Arms a blessing for 60s. If you drop below 3 hearts without dying, you're healed to 50%, get Resistance III and Fire Resistance, and send out an 8-damage fire blast. 5-minute cooldown |
| A2 | Phoenix Dive | leap | Fiery landing burst |
| A3 | Firewing Slash | `crescent` | Fire crescent that ignites enemies |
| A4 | Cinder Storm | `vortex` | Whirlwind of fire |
| A5 | Rising Flame | burst | Fire blast around you, 7 damage, burns |
| A6 | Sunfire Beam | beam | A burning beam |
| A7 | Healing Flames | bolster | Heals 8 and gives Fire Resistance |
| P | **Ashen Heart** | NEW passive | Below 30% HP, your hits set the target on fire and heal you 1 |

### 10. Chaos Sword — Mythic §c ✅ *built in Step 3*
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

**New ability modules:** Step 3 built `reflect`, `meteor`, `glyph`, `rebirth`, `chaos` (roll and wild modes), `refraction`, `stardust`, `spellweave`, `ashen_heart` and `discord`. Step 2 built `swarm`, `vortex`, `spike_line`, `crescent`, `capacitor`, `trap`, `pollinate`, `abrasion`, `bonebreaker`, `moon_phase` and `conductor`. Step 3 adds the rest.

Originally planned list: `swarm`, `vortex`, `spike_line`, `crescent`, `capacitor`, `trap`, `reflect`, `meteor`, `glyph`, `rebirth`, `chaos`, plus the passives pollinate, abrasion, bonebreaker, moon_phase, conductor, refraction, stardust, spellweave, ashen_heart and discord.

---

## New features: ✅ built in Step 3

What was built (tested in Node; not yet tested in-game):

- **Mastery 1–5.** Levels at 0/10/30/75/150 kills. +5% power and −5% cooldowns per level. Level 5 adds a Master aura.
- **Awakening.** A Resonance meter (+8 per hit, +4 per cast, +15 per kill, plus streak bonuses). When it's full, a golden halo appears and the next power deals ×1.5 damage with no cooldown.
- **Kill streaks.** Double Kill, Triple Kill, Rampage and Unstable, with sounds and bonus Resonance.
- **Live tooltips.** Each sword shows its rarity, damage, power count, passive and a mastery progress bar.
- **Collection and 9 milestones**, with title popups and fireworks particles.
- **7 new items:**
  - Elemental Essence (4% drop from kills)
  - Ancient Sword Core (crafted)
  - Mythic Shard (from the Wither ×2, Ender Dragon ×3, Warden and Elder Guardian)
  - Resonance Crystal (fills the meter)
  - Mastery Tome (+1 level)
  - Sword Crate (a random sword: 40/32/20/7/1% by rarity)
  - Whetstone (repairs 25%)
- **Guide Book v3.** New pages: What's New, Mastery & Awakening, Items & Materials, My Collection and Settings. Each sword page shows your own progress.
- **Settings.** Per-player toggles for HUD messages, popups, auras and the ready chime.
- **Effects and sounds.** Equip flourish, kill flourish, level-up spiral, Awakened burst, Mythic and Master idle aura, crate-opening animation, a low-durability warning, and 33 new sound presets.
- **Admin `/scriptevent` commands:** `custom_swords:give_all`, `give_items`, `mastery <1-5>`, `awaken`, `crate`, `stats`, `reset_progress`.
- **Fix to v2:** on-hit passives now always act on the mob you actually struck.

### Original feature plan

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

---

## Status: released ✅

All five steps are done.

- **Release files:** `release/CustomSwords-v3.0.0.mcaddon`, `_BP.mcpack` and `_RP.mcpack`.
- **Images:** `docs/promo_banner_v3.png` and `docs/promo_new_in_3.png`.
- **Textures:** `docs/v3_textures_before_after.png` and `docs/v3_all_swords.png`.
- **Notes:** `docs/RELEASE_NOTES_v3.0.0.md`.

### Rebuilding

```
node --import ./tools/stub-loader.mjs tools/generate.mjs            # item/recipe/lang/texture-atlas JSON
node --import ./tools/stub-loader.mjs tools/validate.mjs            # definition checks
node --import ./tools/stub-loader.mjs tools/simulate.mjs            # every power vs a simulated world
node --import ./tools/stub-loader.mjs tools/scenarios.mjs           # multi-step mechanics
node --import ./tools/stub-loader.mjs tools/progression_test.mjs    # mastery, awakening, items, guide
python3 tools/art/export.py <v2 sword texture dir>                  # textures + pack icons
node --import ./tools/stub-loader.mjs tools/dump_swords.mjs s.json && python3 tools/art/promo.py s.json
python3 tools/package.py 3.0.0                                      # .mcaddon + .mcpacks
```
