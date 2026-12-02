import { distanceTo, randomBetween, taper } from '../support.js';

/**
 * Meteor — something falls from the sky where you point.
 *
 * Starfall Sword. Resolves a ground point like `rift`, then for each meteor
 * draws a warning ring on the ground and a burning head falling diagonally
 * out of the sky over `warnTicks`. On impact: an explosion, a damage falloff
 * from the centre (`edgeFactor` at the rim), outward knockback and fire.
 *
 * `count > 1` makes it a shower: meteors land `staggerTicks` apart at random
 * points within `scatter` blocks of the aim. Each meteor queries the world
 * once, at its own impact.
 *
 * The warning is the counterplay — and the reason a meteor's damage can be
 * the highest single number in the collection. No blocks are ever broken.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const meteor = {
    id: 'custom_swords:meteor',
    name: 'Meteor',
    description: 'Calls a meteor down on the point you aim at.',

    defaults: {
        count: 1,
        scatter: 0,
        damage: 10,
        edgeFactor: 0.5,
        radius: 4,
        cause: 'entityExplosion',
        igniteSeconds: 4,
        warnTicks: 20,
        fallHeight: 16,
        staggerTicks: 5,
        maxTargets: 8,
    },

    validateParams(params) {
        const problems = [];
        if (!Number.isInteger(params.count) || params.count < 1 || params.count > 8) problems.push("'count' must be an integer from 1 to 8.");
        if (typeof params.damage !== 'number' || params.damage <= 0) problems.push("'damage' must be positive.");
        if (typeof params.radius !== 'number' || params.radius <= 0 || params.radius > 8) problems.push("'radius' must be in (0, 8].");
        if (!Number.isInteger(params.warnTicks) || params.warnTicks < 4 || params.warnTicks > 20) {
            problems.push("'warnTicks' must be an integer from 4 to 20 (the fx frame cap).");
        }
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        const aim = services.targeting.resolvePoint(ctx);
        services.combat.playCast(ctx);

        const head = ctx.visual?.caster ?? 'minecraft:basic_flame_particle';
        const tail = ctx.visual?.trail ?? 'minecraft:basic_smoke_particle';
        const accent = ctx.visual?.accent ?? head;
        const big = params.count === 1;

        for (let k = 0; k < params.count; k++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = params.scatter > 0 ? Math.sqrt(Math.random()) * params.scatter : 0;
            const impact = { x: aim.x + Math.cos(angle) * dist, y: aim.y, z: aim.z + Math.sin(angle) * dist };
            const drift = randomBetween(-3, 3);
            const start = { x: impact.x + drift, y: impact.y + params.fallHeight, z: impact.z - 4 };

            const launch = () => {
                services.particles.ring(ctx.dimension, { id: accent }, { x: impact.x, y: impact.y + 0.1, z: impact.z }, params.radius, 16);
                services.fx.animate(params.warnTicks, (_f, t) => {
                    const at = { x: start.x + (impact.x - start.x) * t, y: start.y + (impact.y - start.y) * t, z: start.z + (impact.z - start.z) * t };
                    services.particles.emit(ctx.dimension, { id: head, count: big ? 3 : 2, spread: big ? 0.35 : 0.2 }, at);
                    services.particles.emit(ctx.dimension, { id: tail }, { x: at.x - (impact.x - start.x) * 0.06, y: at.y + 0.8, z: at.z + 0.24 });
                });
                services.fx.later(() => {
                    services.particles.emit(ctx.dimension, { id: big ? 'minecraft:huge_explosion_emitter' : 'minecraft:large_explosion' }, impact);
                    services.particles.ring(ctx.dimension, { id: head }, { x: impact.x, y: impact.y + 0.3, z: impact.z }, params.radius * 0.8, 18);
                    services.sounds.playAt(ctx.dimension, big ? 'meteor_impact' : 'impact_heavy', impact);
                    const caught = services.targeting.around(ctx, impact, params.radius, params.maxTargets);
                    if (caught.length === 0) return;
                    services.combat.strike(ctx, caught, {
                        damage: params.damage,
                        damageCause: params.cause,
                        origin: impact,
                        igniteSeconds: params.igniteSeconds,
                        ignoreHitProtection: !big,
                        knockback: ctx.knockback,
                        damageScale: (target) => taper((distanceTo(impact, target) ?? params.radius) / params.radius, params.edgeFactor),
                    });
                }, params.warnTicks);
            };
            if (k === 0) launch();
            else services.fx.later(launch, k * params.staggerTicks);
        }

        return { ok: true, message: big ? 'meteor incoming' : `${params.count} meteors incoming` };
    },
};
