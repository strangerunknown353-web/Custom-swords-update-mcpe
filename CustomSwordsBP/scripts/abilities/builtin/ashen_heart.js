import { round1 } from '../support.js';

/**
 * Ashen Heart — the closer to ash you are, the hotter you burn.
 *
 * Phoenix Sword's passive. Above `threshold` of max health it is a plain
 * extra point of damage. At or below it, every landed hit sets the target on
 * fire for `igniteSeconds` and heals the wielder `heal`. The comeback
 * mechanic on the comeback sword.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const ashenHeart = {
    id: 'custom_swords:ashen_heart',
    name: 'Ashen Heart',
    description: 'When you are low on health, your hits burn and heal you.',

    defaults: {
        damage: 1,
        cause: 'fire',
        threshold: 0.3,
        heal: 1,
        igniteSeconds: 3,
    },

    validateParams(params) {
        const problems = [];
        if (typeof params.damage !== 'number' || params.damage < 1) problems.push("'damage' must be at least 1.");
        if (typeof params.threshold !== 'number' || params.threshold <= 0 || params.threshold >= 1) problems.push("'threshold' must be in (0, 1).");
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        const target = services.targeting.resolve(ctx)[0];
        if (target === undefined) return { ok: false, message: 'No contact.' };

        const desperate = services.effects.healthFraction(ctx.player) <= params.threshold;
        const report = services.combat.strikeOne(ctx, target, {
            damage: params.damage,
            damageCause: params.cause,
            igniteSeconds: desperate ? params.igniteSeconds : 0,
            applyBindingEffects: desperate,
        });
        if (!report.damaged) return { ok: false, message: 'The blow glanced off.' };
        if (!desperate) return { ok: true, message: 'strike' };
        const healed = services.effects.heal(ctx.player, params.heal);
        return { ok: true, message: `ashen heart +${round1(healed)}` };
    },
};
