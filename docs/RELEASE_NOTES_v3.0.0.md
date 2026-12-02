# Custom Swords 3.0.0

**30 swords · 183 powers · Minecraft Bedrock 1.21.120+**

## Install

- **Easiest:** open `CustomSwords-v3.0.0.mcaddon`. Minecraft imports both packs.
- **Or separately:** open `CustomSwords-v3.0.0_BP.mcpack` (behaviour) and `CustomSwords-v3.0.0_RP.mcpack` (resources).

Then turn on **both packs** for your world. No experimental toggles are needed: the addon uses the stable `@minecraft/server` 2.0.0 and `@minecraft/server-ui` 2.0.0 APIs.

### Upgrading from 2.0.0

The packs keep the same UUIDs, so 3.0.0 replaces 2.0.0 in place. Existing worlds keep every sword they already have. Remove the old 2.0.0 packs from your world first if Minecraft lists both versions.

## How to play

| Action | What it does |
|---|---|
| **Crouch** (tap) | Switch to the sword's next power |
| **Use** (right-click / long-press) | Cast the selected power |
| **Hit** | Trigger the sword's passive |
| Guide Book | Given on first join; craft another from a Book and a Stick |

## New in 3.0

### 10 new swords

| Sword | Rarity | Signature power | Passive |
|---|---|---|---|
| Hive | Uncommon | Swarm Sting: homing stings | Pollinate |
| Sandstorm | Rare | Sandstorm: a 3s whirlwind that follows you | Abrasion |
| Bone | Rare | Bone Spikes: an erupting spike line | Bonebreaker |
| Lunar | Epic | Crescent Wave (+25% at night) | Moon Phase (real moon) |
| Redstone | Epic | Overcharge, Tripwire traps | Conductor (charge) |
| Mirror | Epic | Reflect: returns 60% of damage taken | Refraction |
| Starfall | Legendary | Meteor, Meteor Shower | Stardust |
| Rune | Legendary | Rune circles: Binding, Flame, Frost | Spellweave |
| Phoenix | Mythic | Blazing Rebirth: a second wind | Ashen Heart |
| Chaos | Mythic | Chaos Roll: casts any sword's power | Discord |

### New systems (all 30 swords)

- **Sword Mastery 1–5.** Levels at 10, 30, 75 and 150 kills. +5% power and −5% cooldowns per level. Level 5 adds a Master aura.
- **Awakening.** Hits, casts and kills fill **Resonance**. When it's full, a golden halo appears and your next power deals ×1.5 damage with **no cooldown**.
- **Kill streaks.** Double Kill, Triple Kill, Rampage and Unstoppable, each with bonus Resonance.
- **Live tooltips.** Each sword shows its rarity, damage, power count, passive and a mastery progress bar.
- **Collection and 9 milestones**, with title popups.
- **Guide Book v3.** New pages: What's New, Mastery & Awakening, Items & Materials, My Collection and **Settings**.

### 7 new items

| Item | How to get it | Use |
|---|---|---|
| Elemental Essence | 4% drop from mobs killed with a custom sword | Crafting base |
| Ancient Sword Core | 4 Essence + Diamond + Netherite Scrap | Starfall, Rune, Phoenix, Chaos recipes |
| Mythic Shard | Wither (2), Ender Dragon (3), Warden, Elder Guardian | Phoenix and Chaos recipes |
| Resonance Crystal | 4 Essence + Amethyst Shard (makes 2) | Fills Resonance instantly |
| Mastery Tome | 4 Essence + Lapis + Book | +1 Mastery on your last-held sword |
| Sword Crate | 4 Essence + 4 Iron + Chest | A random sword (40/32/20/7/1% by rarity) |
| Whetstone | Flint + 3 Smooth Stone (makes 2) | Repairs your most worn hotbar sword by 25% |

### Better everywhere

- **Remastered textures** for all 20 existing swords, plus a new pack icon.
- **New effects:** equip, kill, level-up, Awakened, crate-opening and Mythic aura effects.
- **33 new sound presets**, plus a low-durability warning.
- **Fix:** on-hit passives now always act on the mob you actually hit. In 2.0 they could pick a different mob or miss.
- **Fix:** Nova powers no longer say "frozen" on non-frost swords.

## Admin commands (operators)

```
/scriptevent custom_swords:give_all        every sword
/scriptevent custom_swords:give_items      a stack of every v3 item
/scriptevent custom_swords:mastery 5       set the held sword's Mastery (1-5)
/scriptevent custom_swords:awaken          fill Resonance
/scriptevent custom_swords:crate           open a Sword Crate
/scriptevent custom_swords:stats           your collection and mastery
/scriptevent custom_swords:reset_progress  clear your progression
/scriptevent custom_swords:list            (2.0) registry overview
```

## Testing status

- **Tested before release:**
  - All definitions validate.
  - All 183 powers run without errors against a simulated world.
  - Scenario tests pass for Reflect, Rebirth, Stardust, Spellweave, Pollinate, Ashen Heart, Overcharge and 300 Chaos Rolls.
  - Progression tests pass for Mastery, Awakening, streaks, drops, consumables, milestones, admin commands and all 34 guide pages.
  - The packaged `.mcaddon` was unzipped and loaded cleanly.
- **Not yet tested in a real game.** These rely on Bedrock APIs the simulated world can only imitate, so check them first:
  - Reflect and Blazing Rebirth (hurt events)
  - item tooltips (lore)
  - Moon Phase
  - the Settings form
  - crate and tome item use
- **Content log:** the addon logs any definition problem at startup, so check the content log the first time you load it.
