import { repeat } from '../support.js';

/**
 * Glyph — a rune circle drawn on the ground that keeps working.
 *
 * Rune Sword's three runes are all this ability with different effects. The
 * circle is resolved where you aim and lasts `durationTicks`. Every
 * `intervalTicks` it redraws itself (outer ring, counter-rotating inner ring and
 * a five-pointed star) and pulses: everything inside takes `damage`, gets the
 * binding's effects re-applied, and is optionally dragged toward the centre
 * or set alight.
 *
 * A Rune of Binding is a near-total root (Slowness VI refreshed each pulse);
 * Flame burns; Frost slows and fatigues. Nothing is placed in the world.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const glyph = {
    id: 'custom_swords:glyph',
    name: 'Glyph',
    description: 'Inscribes a rune circle that pulses power into everything inside it.',

    defaults: {
        durationTicks: 120,
        intervalTicks: 20,
        radius: 3,
        damage: 1,
        cause: 'magic',
        igniteSeconds: 0,
        pullStrength: 0,
        maxTargets: 8,
    },

    validateParams(params) {
        const problems = [];
        if (!Number.isInteger(params.durationTicks) || params.durationTicks < 20 || params.durationTicks > 400) {
            problems.push("'durationTicks' must be an integer from 20 to 400.");
        }
        if (!Number.isInteger(params.intervalTicks) || params.intervalTicks < 10) problems.push("'intervalTicks' must be at least 10.");
        if (typeof params.radius !== 'number' || params.radius <= 0 || params.radius > 8) problems.push("'radius' must be in (0, 8].");
        if (typeof params.damage !== 'number' || params.damage < 0) problems.push("'damage' must be non-negative.");
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        const centre = services.targeting.resolvePoint(ctx);
        services.combat.playCast(ctx);

        const trail = ctx.visual?.trail ?? 'minecraft:evoker_spell';
        const accent = ctx.visual?.accent ?? trail;
        const ground = { x: centre.x, y: centre.y + 0.1, z: centre.z };

        repeat(services.fx, Math.ceil(params.durationTicks / params.intervalTicks), params.intervalTicks, (i) => {
            services.particles.ring(ctx.dimension, { id: trail }, ground, params.radius, 20, i * 0.15);
            services.particles.ring(ctx.dimension, { id: accent }, ground, params.radius * 0.6, 10, -i * 0.3);
            // Five-pointed star: connect every second vertex.
            const pts = [];
            for (let v = 0; v < 5; v++) {
                const a = (v / 5) * Math.PI * 2 + i * 0.15;
                pts.push({ x: ground.x + Math.cos(a) * params.radius * 0.95, y: ground.y, z: ground.z + Math.sin(a) * params.radius * 0.95 });
            }
            for (let v = 0; v < 5; v++) services.particles.line(ctx.dimension, { id: trail }, pts[v], pts[(v + 2) % 5], 4);

            const inside = services.targeting.around(ctx, centre, params.radius, params.maxTargets);
            if (inside.length === 0) return true;
            services.combat.strike(ctx, inside, {
                damage: params.damage,
                damageCause: params.cause,
                origin: centre,
                igniteSeconds: params.igniteSeconds,
                ignoreHitProtection: true,
                playImpactSound: i === 0,
                knockback: params.pullStrength > 0 ? { horizontal: params.pullStrength, vertical: 0, pull: true } : undefined,
            });
            return true;
        });

        return { ok: true, message: `rune inscribed (${params.durationTicks / 20}s)` };
    },
};
