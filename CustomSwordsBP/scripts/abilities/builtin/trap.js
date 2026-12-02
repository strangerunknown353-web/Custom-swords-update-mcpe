import { repeat } from '../support.js';

/**
 * Trap — arms an invisible pressure point at a block and waits.
 *
 * Redstone Sword's Tripwire. The point is resolved like `rift`'s, but nothing
 * happens there yet: the trap polls a small sphere every `pollTicks` for up to
 * `armTicks`. The first permitted entity to step inside sets it off — a burst
 * on everything within `blastRadius`, with the binding's effects and
 * knockback — and the trap is gone. Unsprung traps simply expire.
 *
 * ## Limits
 *
 * - **No blocks.** The trap is a location and a scheduled check, never a
 *   placed tripwire; nothing is left in the world if the server stops.
 * - **`maxTraps` per player.** Counted in player state; a third trap is refused
 *   (without starting the cooldown) while two are armed.
 * - **Cheap polling.** One small-radius entity query every few ticks per trap,
 *   with a faint marker drawn only every fourth poll.
 * - The caster can never trip their own trap; the target filter excludes them.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const trap = {
    id: 'custom_swords:trap',
    name: 'Trap',
    description: 'Arms a hidden trap where you look; the first enemy to step on it is blasted.',

    defaults: {
        armTicks: 600,
        pollTicks: 5,
        triggerRadius: 1.6,
        blastRadius: 3,
        damage: 6,
        cause: 'magic',
        maxTraps: 2,
        maxTargets: 6,
        counterKey: 'armed_traps',
    },

    validateParams(params) {
        const problems = [];
        if (!Number.isInteger(params.armTicks) || params.armTicks < 20 || params.armTicks > 1200) {
            problems.push("'armTicks' must be an integer from 20 to 1200.");
        }
        if (!Number.isInteger(params.pollTicks) || params.pollTicks < 2) problems.push("'pollTicks' must be at least 2.");
        if (typeof params.damage !== 'number' || params.damage <= 0) problems.push("'damage' must be positive.");
        if (!Number.isInteger(params.maxTraps) || params.maxTraps < 1) problems.push("'maxTraps' must be a positive integer.");
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        const armed = Number(services.state.get(ctx.playerId, params.counterKey, 0)) || 0;
        if (armed >= params.maxTraps) {
            return { ok: false, message: `${armed} traps already armed.` };
        }

        const point = services.targeting.resolvePoint(ctx);
        services.combat.playCast(ctx);
        services.state.set(ctx.playerId, params.counterKey, armed + 1);

        const trail = ctx.visual?.trail ?? 'minecraft:redstone_wire_dust_particle';
        const accent = ctx.visual?.accent ?? trail;
        services.particles.ring(ctx.dimension, { id: accent }, point, params.triggerRadius, 10);

        const release = () => {
            services.state.update(ctx.playerId, params.counterKey, 0, (n) => Math.max(0, (Number(n) || 0) - 1));
        };

        const polls = Math.ceil(params.armTicks / params.pollTicks);
        repeat(services.fx, polls, params.pollTicks, (i) => {
            let tripped;
            try {
                if (!ctx.player.isValid) {
                    release();
                    return false;
                }
                tripped = services.targeting.around(ctx, point, params.triggerRadius, 1);
            } catch {
                release();
                return false;
            }

            if (tripped.length > 0) {
                const caught = services.targeting.around(ctx, point, params.blastRadius, params.maxTargets);
                services.particles.ring(ctx.dimension, { id: trail }, point, params.blastRadius, 18);
                services.particles.emit(ctx.dimension, { id: 'minecraft:large_explosion' }, point);
                services.sounds.playAt(ctx.dimension, 'impact_heavy', point);
                services.combat.strike(ctx, caught, {
                    damage: params.damage,
                    damageCause: params.cause,
                    origin: point,
                    knockback: ctx.knockback,
                    ignoreHitProtection: true,
                });
                services.feedback.actionBar(ctx.player, `§cTripwire sprung§r — ${caught.length} caught`);
                release();
                return false;
            }

            if (i % 4 === 0) services.particles.emit(ctx.dimension, { id: trail }, { x: point.x, y: point.y + 0.15, z: point.z });
            if (i === polls - 1) release();
            return true;
        });

        return { ok: true, message: `armed (${armed + 1}/${params.maxTraps})` };
    },
};
