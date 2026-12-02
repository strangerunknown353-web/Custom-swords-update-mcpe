/**
 * Moon Phase — a passive that follows the real moon.
 *
 * Lunar Sword. By day (and in the Nether or End) the hit adds only the base
 * `damage`. At night in the overworld it adds `phaseBonus[phase]` on top, read
 * from the world's actual moon phase: full moon (phase 0) is the peak, new moon
 * (phase 4) adds nothing. Players who check the sky get a better sword.
 *
 * At night the binding's effects are applied as well (Lunar: a brief Weakness),
 * so the night bonus is visible, not just a number.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const moonPhase = {
    id: 'custom_swords:moon_phase',
    name: 'Moon Phase',
    description: 'Stronger at night, strongest under a full moon.',

    defaults: {
        damage: 1,
        cause: 'magic',
        /** Index = moon phase 0 (full) .. 7. */
        phaseBonus: [3, 2, 1.5, 1, 0, 1, 1.5, 2],
    },

    validateParams(params) {
        const problems = [];
        if (typeof params.damage !== 'number' || params.damage < 1) problems.push("'damage' must be at least 1.");
        if (
            !Array.isArray(params.phaseBonus) ||
            params.phaseBonus.length !== 8 ||
            !params.phaseBonus.every((v) => typeof v === 'number' && v >= 0 && v <= 10)
        ) {
            problems.push("'phaseBonus' must be 8 numbers between 0 and 10.");
        }
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        const target = services.targeting.resolve(ctx)[0];
        if (target === undefined) return { ok: false, message: 'No contact.' };

        const night = services.environment.isNight(ctx.dimension);
        const phase = night ? services.environment.moonPhase() : undefined;
        const bonus = phase === undefined ? 0 : params.phaseBonus[phase];

        const report = services.combat.strikeOne(ctx, target, {
            damage: params.damage + bonus,
            damageCause: params.cause,
            applyBindingEffects: night,
        });
        if (!report.damaged) return { ok: false, message: 'The blow glanced off.' };
        if (!night) return { ok: true, message: 'strike' };
        return { ok: true, message: phase === 0 ? 'full moon +3' : `moonlit +${bonus}` };
    },
};
