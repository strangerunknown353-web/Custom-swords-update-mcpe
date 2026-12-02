/**
 * Abrasion — a chance to inflict, and a reward for hitting what is inflicted.
 *
 * Sandstorm Sword's passive. Every landed hit has `chance` to apply the
 * binding's effects (Blindness, for Sandstorm). A target that *already* carries
 * `bonusIf` takes `bonusDamage` extra — so the sand in its eyes makes every
 * following blow land harder, and the sword's Sandstorm active sets it up.
 *
 * The bonus check reads the effect before this hit applies anything, so a hit
 * can never trigger its own bonus.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const abrasion = {
    id: 'custom_swords:abrasion',
    name: 'Abrasion',
    description: 'Hits may blind; blinded targets take extra damage.',

    defaults: {
        damage: 1,
        cause: 'entityAttack',
        chance: 0.25,
        bonusIf: 'blindness',
        bonusDamage: 1,
    },

    validateParams(params) {
        const problems = [];
        if (typeof params.damage !== 'number' || params.damage < 1) problems.push("'damage' must be at least 1.");
        if (typeof params.chance !== 'number' || params.chance < 0 || params.chance > 1) {
            problems.push("'chance' must be between 0 and 1.");
        }
        if (typeof params.bonusDamage !== 'number' || params.bonusDamage < 0) problems.push("'bonusDamage' must be non-negative.");
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        const target = services.targeting.resolve(ctx)[0];
        if (target === undefined) return { ok: false, message: 'No contact.' };

        const exposed = typeof params.bonusIf === 'string' && services.effects.has(target, params.bonusIf);
        const report = services.combat.strikeOne(ctx, target, {
            damage: params.damage + (exposed ? params.bonusDamage : 0),
            damageCause: params.cause,
            applyBindingEffects: false,
        });
        if (!report.damaged) return { ok: false, message: 'The blow glanced off.' };

        if (Math.random() < params.chance && ctx.effects.length > 0) {
            services.effects.applyMany(target, ctx.effects);
            return { ok: true, message: 'sand in the eyes' };
        }
        return { ok: true, message: exposed ? 'abraded' : 'strike' };
    },
};
