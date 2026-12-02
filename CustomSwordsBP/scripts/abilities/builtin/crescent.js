import { arc, distanceTo, flatDirection, locationOf } from '../support.js';

/**
 * Crescent — a travelling arc of energy that sweeps outward from the swing.
 *
 * `cleave` is instantaneous: everything in the cone is hit on the casting tick,
 * scaled by angle. A crescent is a *wave*. The arc is drawn expanding outward
 * at `speed` blocks per tick, and each target is struck when the wave actually
 * reaches it — a mob eight blocks away is hit visibly after one at arm's length.
 * Damage is flat across the arc; the wave does not weaken.
 *
 * `nightBonus` is the Lunar Sword's hook: a fraction added to damage while it
 * is night in the overworld. Phoenix's Firewing Slash leaves it at 0 and sets
 * `igniteSeconds` instead.
 *
 * Targets are resolved once with the binding's `cone` targeting.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const crescent = {
    id: 'custom_swords:crescent',
    name: 'Crescent',
    description: 'Sends an expanding crescent wave through everything in front of you.',

    defaults: {
        damage: 6,
        cause: 'magic',
        /** Blocks the wave travels per tick. */
        speed: 1.2,
        arcPoints: 13,
        igniteSeconds: 0,
        /** Extra damage fraction at night, e.g. 0.25 = +25%. */
        nightBonus: 0,
    },

    validateParams(params) {
        const problems = [];
        if (typeof params.damage !== 'number' || params.damage <= 0) problems.push("'damage' must be positive.");
        if (typeof params.speed !== 'number' || params.speed < 0.3 || params.speed > 4) {
            problems.push("'speed' must be between 0.3 and 4 blocks per tick.");
        }
        if (typeof params.nightBonus !== 'number' || params.nightBonus < 0 || params.nightBonus > 1) {
            problems.push("'nightBonus' must be between 0 and 1.");
        }
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        services.combat.playCast(ctx);

        const feet = locationOf(ctx.player);
        if (feet === undefined) return { ok: false, message: 'Nowhere to swing from.' };
        const range = ctx.targeting.range ?? 8;
        const angle = ctx.targeting.angleDegrees ?? 120;
        const dir = flatDirection(ctx.viewDirection);
        const chest = { x: feet.x, y: feet.y + 1.1, z: feet.z };

        const trail = ctx.visual?.trail ?? 'minecraft:critical_hit_emitter';
        const accent = ctx.visual?.accent ?? trail;
        const frames = Math.max(2, Math.ceil(range / params.speed));
        services.fx.animate(frames, (_frame, t) => {
            const r = 0.8 + t * (range - 0.8);
            arc(services.particles, ctx.dimension, trail, chest, dir, r, angle, params.arcPoints);
            // Thinner trailing edge one step behind, so the wave has depth.
            if (r > 1.6) arc(services.particles, ctx.dimension, accent, chest, dir, r - 0.7, angle * 0.8, Math.ceil(params.arcPoints / 2));
        });

        const targets = services.targeting.resolve(ctx);
        if (targets.length === 0) return { ok: false, message: 'The wave passed through nothing.' };

        const night = params.nightBonus > 0 && services.environment.isNight(ctx.dimension);
        const damage = params.damage * (night ? 1 + params.nightBonus : 1);

        for (const target of targets) {
            const distance = distanceTo(feet, target) ?? 0;
            const delay = Math.floor(distance / params.speed);
            const hit = () =>
                services.combat.strikeOne(ctx, target, {
                    damage,
                    damageCause: params.cause,
                    igniteSeconds: params.igniteSeconds,
                    knockback: ctx.knockback,
                });
            if (delay <= 0) hit();
            else services.fx.later(hit, delay);
        }

        const count = targets.length === 1 ? '1 caught' : `${targets.length} caught`;
        return { ok: true, message: night ? `${count} §b(moonlit)§r` : count };
    },
};
