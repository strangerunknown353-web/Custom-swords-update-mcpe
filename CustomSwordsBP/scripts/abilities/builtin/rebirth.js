import { locationOf } from '../support.js';

/**
 * Rebirth — an armed blessing that answers near-death.
 *
 * Phoenix Sword's Blazing Rebirth. Installs a guard for `armTicks`. The first
 * time the wielder is hurt and left alive below `threshold` health, the guard
 * fires once and is consumed: heal to `healFraction` of max health, apply the
 * binding's effects to the *wielder* (Resistance, Fire Resistance), and erupt
 * in a blast of flame that strikes everything within `blastRadius`.
 *
 * It cannot cheat a single blow that kills outright from high health — the
 * engine reports the hurt after the death — so it is a second wind, not a
 * totem. The long cooldown is on the arming, not the save.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const rebirth = {
    id: 'custom_swords:rebirth',
    name: 'Rebirth',
    description: 'If you fall to near death while armed, rise again in flame.',

    defaults: {
        armTicks: 1200,
        threshold: 6,
        healFraction: 0.5,
        blastDamage: 8,
        blastRadius: 5,
        igniteSeconds: 5,
        cause: 'fire',
        maxTargets: 10,
        guardName: 'rebirth',
    },

    validateParams(params) {
        const problems = [];
        if (!Number.isInteger(params.armTicks) || params.armTicks < 100 || params.armTicks > 2400) {
            problems.push("'armTicks' must be an integer from 100 to 2400.");
        }
        if (typeof params.threshold !== 'number' || params.threshold <= 0) problems.push("'threshold' must be positive.");
        if (typeof params.healFraction !== 'number' || params.healFraction <= 0 || params.healFraction > 1) {
            problems.push("'healFraction' must be in (0, 1].");
        }
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        services.combat.playCast(ctx);
        const accent = ctx.visual?.accent ?? 'minecraft:basic_flame_particle';
        const caster = ctx.visual?.caster ?? accent;

        services.state.addGuard(ctx.playerId, params.guardName, {
            untilTick: ctx.currentTick + params.armTicks,
            onHurt: (hurt) => {
                if (!(hurt.healthAfter > 0) || hurt.healthAfter >= params.threshold) return false;
                const max = services.effects.maxHealth(ctx.player);
                services.effects.heal(ctx.player, Math.max(0, max * params.healFraction - hurt.healthAfter));
                if (ctx.effects.length > 0) services.effects.applyMany(ctx.player, ctx.effects);
                services.effects.extinguish(ctx.player);

                const feet = locationOf(ctx.player);
                if (feet !== undefined) {
                    services.sounds.playAt(ctx.dimension, 'phoenix_rebirth', feet);
                    services.particles.emit(ctx.dimension, { id: 'minecraft:totem_particle', count: 30, spread: 1.2 }, { x: feet.x, y: feet.y + 1, z: feet.z });
                    services.fx.animate(10, (_f, t) => {
                        services.particles.ring(ctx.dimension, { id: caster }, { x: feet.x, y: feet.y + 0.2, z: feet.z }, 0.5 + t * params.blastRadius, 18);
                        services.particles.ring(ctx.dimension, { id: accent }, { x: feet.x, y: feet.y + t * 3, z: feet.z }, 0.8, 8, t * 6);
                    });
                    const caught = services.targeting.around(ctx, feet, params.blastRadius, params.maxTargets);
                    services.combat.strike(ctx, caught, {
                        damage: params.blastDamage,
                        damageCause: params.cause,
                        igniteSeconds: params.igniteSeconds,
                        applyBindingEffects: false,
                        ignoreHitProtection: true,
                        knockback: { horizontal: 1.2, vertical: 0.4, mode: 'away' },
                    });
                }
                services.feedback.actionBar(ctx.player, '§6§lREBORN IN FLAME§r');
                return true;
            },
        });

        return { ok: true, message: `armed for ${params.armTicks / 20}s` };
    },
};
