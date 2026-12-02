import { locationOf, scaleKnockback } from '../support.js';

/**
 * Capacitor — spends every charge you have banked in one discharge.
 *
 * The active half of Redstone Sword's circuit. The passive (`conductor`) banks
 * one charge per landed hit; this reads the whole bank, empties it, and turns
 * it into an area pulse whose damage and push both grow with the charge spent.
 *
 * It refuses to fire on an empty bank (`minCharges`), and it refuses — without
 * spending — when nothing is in range, so the charge is never thrown away on
 * empty air. Cooldown only starts on a discharge that hit something.
 *
 * Charges are life-scoped through `PlayerStateStore`, so dying empties the bank.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const capacitor = {
    id: 'custom_swords:capacitor',
    name: 'Capacitor',
    description: 'Releases every banked charge as one pulse; more charge, more power.',

    defaults: {
        chargeName: 'redstone',
        baseDamage: 2,
        perCharge: 1,
        maxDamage: 12,
        minCharges: 1,
        cause: 'magic',
        ringPoints: 22,
    },

    validateParams(params) {
        const problems = [];
        if (typeof params.chargeName !== 'string' || params.chargeName.length === 0) {
            problems.push("'chargeName' must be a non-empty string.");
        }
        for (const field of ['baseDamage', 'perCharge', 'maxDamage']) {
            if (typeof params[field] !== 'number' || params[field] < 0) problems.push(`'${field}' must be non-negative.`);
        }
        if (!Number.isInteger(params.minCharges) || params.minCharges < 1) {
            problems.push("'minCharges' must be a positive integer.");
        }
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        const banked = services.state.charges(ctx.playerId, params.chargeName);
        if (banked < params.minCharges) {
            return { ok: false, message: `No charge stored. Land hits to charge up (need ${params.minCharges}).` };
        }

        const targets = services.targeting.resolve(ctx);
        if (targets.length === 0) return { ok: false, message: `Nothing in range. ${banked} charge kept.` };

        const spent = services.state.spendCharges(ctx.playerId, params.chargeName);
        services.combat.playCast(ctx);

        const feet = locationOf(ctx.player);
        if (feet !== undefined) {
            const range = ctx.targeting.range ?? 5;
            services.particles.ring(ctx.dimension, { id: ctx.visual?.trail ?? 'minecraft:redstone_wire_dust_particle' }, { x: feet.x, y: feet.y + 0.4, z: feet.z }, range, params.ringPoints);
            services.particles.ring(ctx.dimension, { id: ctx.visual?.accent ?? 'minecraft:redstone_ore_dust_particle' }, { x: feet.x, y: feet.y + 1.2, z: feet.z }, range * 0.6, Math.ceil(params.ringPoints / 2));
        }

        const damage = Math.min(params.maxDamage, params.baseDamage + params.perCharge * spent);
        const report = services.combat.strike(ctx, targets, {
            damage,
            damageCause: params.cause,
            knockback: scaleKnockback(ctx.knockback, 0.5 + spent / 10),
        });

        return { ok: true, message: `${spent} charge → ${Math.round(damage)} dmg ×${report.damaged}` };
    },
};
