import { locationOf, repeat } from '../support.js';

/**
 * Reflect — for a few seconds, part of every blow you take is returned.
 *
 * Mirror Sword's signature. Installs a life-scoped guard (see
 * `systems/guardians.js`) that, whenever the wielder is hurt by an entity,
 * strikes that entity back for `fraction` of the damage (capped by
 * `maxReflect`). The returned blow goes through the normal combat layer with
 * this cast's context, so it respects PvP and target filters, and it uses the
 * `thorns` cause so two mirrors cannot reflect a hit back and forth forever.
 *
 * A glass shell of particles shimmers around the wielder while it is up.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const reflect = {
    id: 'custom_swords:reflect',
    name: 'Reflect',
    description: 'Returns part of every blow you take to the attacker.',

    defaults: {
        durationTicks: 60,
        fraction: 0.6,
        maxReflect: 10,
        cause: 'thorns',
        guardName: 'reflect',
    },

    validateParams(params) {
        const problems = [];
        if (!Number.isInteger(params.durationTicks) || params.durationTicks < 10 || params.durationTicks > 200) {
            problems.push("'durationTicks' must be an integer from 10 to 200.");
        }
        if (typeof params.fraction !== 'number' || params.fraction <= 0 || params.fraction > 1.5) {
            problems.push("'fraction' must be in (0, 1.5].");
        }
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        services.combat.playCast(ctx);
        const accent = ctx.visual?.accent ?? 'minecraft:endrod';
        const target = ctx.visual?.target ?? accent;

        services.state.addGuard(ctx.playerId, params.guardName, {
            untilTick: ctx.currentTick + params.durationTicks,
            onHurt: (hurt) => {
                if (hurt.cause === 'thorns' || hurt.attacker === undefined) return false;
                let attackerId;
                try {
                    attackerId = hurt.attacker.id;
                } catch {
                    return false;
                }
                if (attackerId === ctx.playerId) return false;
                const amount = Math.min(params.maxReflect, hurt.damage * params.fraction);
                if (!(amount > 0)) return false;
                const from = locationOf(ctx.player, 1.1);
                const to = locationOf(hurt.attacker, 1);
                if (from !== undefined && to !== undefined) services.particles.line(ctx.dimension, { id: target }, from, to, 6);
                services.combat.strikeOne(ctx, hurt.attacker, {
                    damage: amount,
                    damageCause: params.cause,
                    ignoreHitProtection: true,
                    knockback: { horizontal: 0.5, vertical: 0.15, mode: 'away' },
                });
                return false;
            },
        });

        // A faceted shell: two counter-rotating rings, refreshed every 5 ticks.
        repeat(services.fx, Math.ceil(params.durationTicks / 5), 5, (i) => {
            const feet = locationOf(ctx.player);
            if (feet === undefined) return false;
            services.particles.ring(ctx.dimension, { id: accent }, { x: feet.x, y: feet.y + 0.6, z: feet.z }, 0.9, 8, i * 0.4);
            services.particles.ring(ctx.dimension, { id: accent }, { x: feet.x, y: feet.y + 1.5, z: feet.z }, 0.7, 6, -i * 0.4);
            return true;
        });

        return { ok: true, message: `${Math.round(params.fraction * 100)}% reflected for ${params.durationTicks / 20}s` };
    },
};
