import { pickRandom } from '../support.js';

/**
 * Discord — every hit inflicts something, but never the same thing twice in
 * a row on purpose.
 *
 * Chaos Sword's passive. The binding's `effects` list is a *pool*: each landed
 * hit applies exactly one, chosen at random. Because the pool is the
 * binding's normal effect list, every entry is validated like any other
 * effect at load time.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const discord = {
    id: 'custom_swords:discord',
    name: 'Discord',
    description: 'Each hit applies a random affliction.',

    defaults: {
        damage: 1,
        cause: 'magic',
    },

    validateParams(params) {
        if (typeof params.damage !== 'number' || params.damage < 1) return ["'damage' must be at least 1."];
        return [];
    },

    execute(ctx) {
        const { params, services } = ctx;
        const target = services.targeting.resolve(ctx)[0];
        if (target === undefined) return { ok: false, message: 'No contact.' };

        const report = services.combat.strikeOne(ctx, target, {
            damage: params.damage,
            damageCause: params.cause,
            applyBindingEffects: false,
        });
        if (!report.damaged) return { ok: false, message: 'The blow glanced off.' };
        const chosen = pickRandom(ctx.effects);
        if (chosen === undefined) return { ok: true, message: 'strike' };
        services.effects.apply(target, chosen);
        return { ok: true, message: chosen.effect.replace(/_/g, ' ') };
    },
};
