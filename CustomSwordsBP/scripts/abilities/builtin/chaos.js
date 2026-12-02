import { pickRandom, randomBetween } from '../support.js';

/**
 * Chaos — no two casts agree.
 *
 * Chaos Sword, two modes:
 *
 * - **`roll`** (Chaos Roll): casts a random selectable power from any *other*
 *   sword in the collection, through `services.catalogue`, with that power's
 *   own targeting, visuals and numbers. The Chaos binding's cooldown applies;
 *   the borrowed power's does not. If the rolled power finds nothing to act
 *   on, the cast fails like any other whiff and costs nothing.
 *
 * - **`wild`**: runs one fixed `inner` ability, but randomises it — `pick` of
 *   the binding's effects chosen at random, any `randomParams` ranges rolled
 *   (`{ distance: [4, 10] }`), and optionally a random knockback direction.
 *   Wild Beam, Unstable Nova, Fracture, Pandemonium and Coinflip Ward are all
 *   this mode, which is why their effect lists are pools rather than recipes.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const chaos = {
    id: 'custom_swords:chaos',
    name: 'Chaos',
    description: 'Casts something unpredictable.',

    defaults: {
        mode: 'roll',
        inner: undefined,
        innerParams: {},
        pick: 1,
        randomParams: {},
        randomKnockback: false,
    },

    validateParams(params) {
        const problems = [];
        if (params.mode !== 'roll' && params.mode !== 'wild') problems.push("'mode' must be 'roll' or 'wild'.");
        if (params.mode === 'wild' && (typeof params.inner !== 'string' || !params.inner.includes(':'))) {
            problems.push("'wild' mode needs an 'inner' ability id.");
        }
        if (params.inner === 'custom_swords:chaos') problems.push("'inner' cannot be chaos itself.");
        if (!Number.isInteger(params.pick) || params.pick < 0) problems.push("'pick' must be a non-negative integer.");
        for (const [key, range] of Object.entries(params.randomParams ?? {})) {
            if (!Array.isArray(range) || range.length !== 2 || !range.every(Number.isFinite) || range[0] > range[1]) {
                problems.push(`'randomParams.${key}' must be [min, max].`);
            }
        }
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        const catalogue = services.catalogue;
        if (catalogue === undefined) return { ok: false, message: 'Chaos is unavailable.' };

        if (params.mode === 'roll') {
            const rolled = catalogue.randomUseBinding([ctx.sword.id], ['custom_swords:chaos', 'custom_swords:capacitor', 'custom_swords:trap']);
            if (rolled === undefined) return { ok: false, message: 'Nothing to borrow.' };
            const sub = catalogue.contextFor(ctx, rolled.sword, rolled.binding);
            const ability = catalogue.ability(rolled.binding.abilityId);
            if (sub === undefined || ability === undefined) return { ok: false, message: 'The roll fizzled.' };
            const result = ability.execute(sub) ?? { ok: true };
            const label = rolled.binding.label ?? ability.name;
            services.fx.forAbility(sub);
            return {
                ok: result.ok,
                message: `§k!§r §e${rolled.sword.name}§r: §b${label}§r ${result.message ? `§7${result.message}` : ''}`,
            };
        }

        const ability = catalogue.ability(params.inner);
        if (ability === undefined) return { ok: false, message: 'The chaos has no shape.' };
        const rolledParams = { ...params.innerParams };
        for (const [key, [min, max]] of Object.entries(params.randomParams ?? {})) {
            const value = randomBetween(min, max);
            rolledParams[key] = Number.isInteger(min) && Number.isInteger(max) ? Math.round(value) : Math.round(value * 10) / 10;
        }
        const pool = [...ctx.effects];
        const effects = [];
        for (let i = 0; i < params.pick && pool.length > 0; i++) {
            const chosen = pickRandom(pool);
            pool.splice(pool.indexOf(chosen), 1);
            effects.push(chosen);
        }
        let knockback = ctx.knockback;
        if (params.randomKnockback && knockback !== undefined) {
            const a = Math.random() * Math.PI * 2;
            knockback = { horizontal: knockback.horizontal, vertical: knockback.vertical, direction: { x: Math.cos(a), y: 0, z: Math.sin(a) } };
        }
        const sub = {
            ...ctx,
            binding: { ...ctx.binding, abilityId: params.inner, params: rolledParams },
            effects: params.pick > 0 ? effects : ctx.effects,
            knockback,
            params: { ...(ability.defaults ?? {}), ...rolledParams },
        };
        const result = ability.execute(sub) ?? { ok: true };
        const names = effects.map((e) => e.effect.replace(/_/g, ' ')).join(', ');
        return { ...result, message: [result.message, names && `§d${names}§r`].filter(Boolean).join(' · ') };
    },
};
