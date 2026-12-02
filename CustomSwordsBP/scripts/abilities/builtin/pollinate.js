import { round1 } from '../support.js';

/**
 * Pollinate — a rhythm passive: every Nth landed hit pays out.
 *
 * Hive Sword's passive. Each landed hit adds one to a life-scoped counter; the
 * hit that fills it heals the wielder and applies the binding's effects to the
 * target, then the counter empties. Ordinary hits apply nothing extra, so the
 * payoff is a beat you can feel rather than a constant trickle.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const pollinate = {
    id: 'custom_swords:pollinate',
    name: 'Pollinate',
    description: 'Every few hits, heal yourself and afflict the target.',

    defaults: {
        damage: 1,
        cause: 'magic',
        everyN: 4,
        heal: 1,
        counterName: 'pollen',
    },

    validateParams(params) {
        const problems = [];
        if (typeof params.damage !== 'number' || params.damage < 1) problems.push("'damage' must be at least 1.");
        if (!Number.isInteger(params.everyN) || params.everyN < 2) problems.push("'everyN' must be an integer of at least 2.");
        if (typeof params.heal !== 'number' || params.heal < 0) problems.push("'heal' must be non-negative.");
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        const target = services.targeting.resolve(ctx)[0];
        if (target === undefined) return { ok: false, message: 'No contact.' };

        const report = services.combat.strikeOne(ctx, target, {
            damage: params.damage,
            damageCause: params.cause,
            applyBindingEffects: false,
            applyBindingParticles: false,
        });
        if (!report.damaged) return { ok: false, message: 'The blow glanced off.' };

        const count = services.state.addCharge(ctx.playerId, params.counterName, 1, params.everyN);
        if (count < params.everyN) return { ok: true, message: `pollen ${count}/${params.everyN}` };

        services.state.spendCharges(ctx.playerId, params.counterName);
        if (ctx.effects.length > 0) services.effects.applyMany(target, ctx.effects);
        for (const particle of ctx.particles) {
            if (particle.at === 'target') {
                try {
                    services.particles.emit(ctx.dimension, particle, target.location);
                } catch {
                    // Target died to the hit; nothing to draw on.
                }
            }
        }
        const healed = services.effects.heal(ctx.player, params.heal);
        return { ok: true, message: healed > 0 ? `pollinated +${round1(healed)}` : 'pollinated' };
    },
};
