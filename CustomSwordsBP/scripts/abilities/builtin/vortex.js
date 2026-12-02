import { locationOf, repeat } from '../support.js';

/**
 * Vortex — a storm that travels *with* the wielder for a few seconds.
 *
 * Every other area ability in the collection resolves once, on the casting
 * tick. This one pulses: every `intervalTicks` it re-centres on wherever the
 * wielder now stands, catches what is inside, nicks it, drags it a little
 * inward and re-applies the binding's effects. Walking through a crowd with it
 * up is the point — Sandstorm blinds a mob pack you wade into, Phoenix's Cinder
 * Storm sets it alight.
 *
 * Damage per pulse is deliberately small. Six pulses of 1 is a respectable 6
 * spread over three seconds, and the hurt-immunity window means a pulse rate
 * faster than ~11 ticks would mostly be absorbed anyway.
 *
 * The storm ends early if the wielder leaves or dies. Nothing is left behind.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const vortex = {
    id: 'custom_swords:vortex',
    name: 'Vortex',
    description: 'A whirling storm that follows you, striking everything caught inside.',

    defaults: {
        pulses: 6,
        intervalTicks: 11,
        radius: 4,
        damage: 1,
        cause: 'magic',
        maxTargets: 8,
        igniteSeconds: 0,
        /** Inward drag per pulse. 0 for none. */
        pullStrength: 0.25,
        ringPoints: 14,
    },

    validateParams(params) {
        const problems = [];
        if (!Number.isInteger(params.pulses) || params.pulses < 1 || params.pulses > 20) {
            problems.push("'pulses' must be an integer from 1 to 20.");
        }
        if (!Number.isInteger(params.intervalTicks) || params.intervalTicks < 5) {
            problems.push("'intervalTicks' must be an integer of at least 5.");
        }
        if (typeof params.radius !== 'number' || params.radius <= 0 || params.radius > 10) {
            problems.push("'radius' must be in (0, 10].");
        }
        if (typeof params.damage !== 'number' || params.damage < 0) problems.push("'damage' must be non-negative.");
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        services.combat.playCast(ctx);

        const trail = ctx.visual?.trail ?? 'minecraft:basic_smoke_particle';
        const accent = ctx.visual?.accent ?? trail;

        repeat(services.fx, params.pulses, params.intervalTicks, (i) => {
            const feet = locationOf(ctx.player);
            if (feet === undefined) return false;

            // Three stacked rings, each turned a little further every pulse:
            // a funnel that visibly spins.
            for (let layer = 0; layer < 3; layer++) {
                const r = params.radius * (0.55 + layer * 0.22);
                services.particles.ring(
                    ctx.dimension,
                    { id: layer === 1 ? accent : trail },
                    { x: feet.x, y: feet.y + 0.3 + layer * 0.8, z: feet.z },
                    r,
                    params.ringPoints,
                    i * 0.7 + layer,
                );
            }

            const caught = services.targeting.around(ctx, feet, params.radius, params.maxTargets);
            if (caught.length === 0) return true;
            services.combat.strike(ctx, caught, {
                damage: params.damage,
                damageCause: params.cause,
                origin: feet,
                igniteSeconds: params.igniteSeconds,
                ignoreHitProtection: true,
                // Only the first pulse plays per-target impact sounds; six
                // rounds of them would be noise.
                playImpactSound: i === 0,
                knockback:
                    params.pullStrength > 0 ? { horizontal: params.pullStrength, vertical: 0.05, pull: true } : undefined,
            });
            return true;
        });

        const seconds = Math.round((params.pulses * params.intervalTicks) / 2) / 10;
        return { ok: true, message: `${seconds}s storm` };
    },
};
