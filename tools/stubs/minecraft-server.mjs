// Minimal stand-in for @minecraft/server so the pure parts of the framework
// can be loaded and exercised in Node. Anything not listed is a harmless proxy.
const handler = { get: (t, k) => (k in t ? t[k] : new Proxy(function () {}, handler)), apply: () => undefined };
const deep = () => new Proxy(function () {}, handler);
export const system = { currentTick: 0, runTimeout: (fn) => (globalThis.__queue ??= []).push(fn), runInterval: () => 0, run: (fn) => fn(), beforeEvents: deep(), afterEvents: deep(), clearRun() {} };
export const world = { getTimeOfDay: () => 18000, getMoonPhase: () => 0, afterEvents: deep(), beforeEvents: deep(), getAllPlayers: () => [], gameRules: { pvp: true }, getDynamicProperty() {}, setDynamicProperty() {} };
export const EntityDamageCause = new Proxy({}, { get: (_, k) => String(k) });
export const EquipmentSlot = { Head: 'Head', Chest: 'Chest', Legs: 'Legs', Feet: 'Feet', Mainhand: 'Mainhand', Offhand: 'Offhand' };
export class ItemStack {
    constructor(typeId, amount = 1) { this.typeId = typeId; this.amount = amount; this.dur = { damage: 0, maxDurability: 1000 }; }
    setLore(l) { this.lore = [...l]; } getLore() { return this.lore ?? []; }
    getComponent(n) { return n === 'minecraft:durability' ? this.dur : undefined; }
    hasComponent() { return true; } getTags() { return []; } hasTag() { return false; }
}
export class MolangVariableMap { setColorRGB() {} setColorRGBA() {} setFloat() {} setVector3() {} }
export const InputButton = { Sneak: 'Sneak', Jump: 'Jump' };
export const ButtonState = { Pressed: 'Pressed', Released: 'Released' };
export const GameMode = { creative: 'creative', survival: 'survival' };
export const MoonPhase = { FullMoon: 0 };
export const CustomComponentParameters = class {};
