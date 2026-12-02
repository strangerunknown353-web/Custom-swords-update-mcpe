import { locationOf } from '../support.js';

/**
 * Swarm — a volley of small homing strikes shared across everything nearby.
 *
 * Hive Sword's bees and Rune Sword's arcane missiles. The binding's targeting
 * (normally `area`) picks the victims once; the bolts are then dealt out
 * round-robin, so three enemies each take their share instead of the nearest
 * soaking the whole volley.
 *
 * ## Why stings are spaced per target
 *
 * Bedrock gives a struck mob about half a second of hurt-immunity, and a hit
 * inside that window is silently absorbed. Five stings two ticks apart on one
 * zombie would land one. So each bolt is scheduled at the later of "its slot in
 * the volley" and "11 ticks after the last bolt that went to the same target":
 * a lone target still takes every sting, just more slowly.
 *
 * Every bolt bypasses the framework's cross-cast hit protection (it is one
 * cast, not five) but each still passes the full damage validation, so the PvP
 * rule and the target filter apply to every sting individually.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const swarm = {
    id: 'custom_swords:swarm',
    name: 'Swarm',
    description: 'Looses homing strikes that share themselves out between every nearby enemy.',

    defaults: {
        bolts: 5,
        damage: 1.5,
        cause: 'magic',
        /** Ticks between bolts when they go to different targets. */
        intervalTicks: 4,
        /** Minimum ticks between two bolts on the same target (hurt-immunity). */
        sameTargetTicks: 11,
        /** Particles along each bolt's flight line. */
        flightPoints: 7,
        igniteSeconds: 0,
        /** Noun for the action-bar message: "5 stings". */
        noun: 'bolts',
    },

    validateParams(params) {
        const problems = [];
        if (!Number.isInteger(params.bolts) || params.bolts < 1 || params.bolts > 12) {
            problems.push("'bolts' must be an integer from 1 to 12.");
        }
        if (typeof params.damage !== 'number' || params.damage <= 0) problems.push("'damage' must be positive.");
        if (!Number.isInteger(params.intervalTicks) || params.intervalTicks < 1) {
            problems.push("'intervalTicks' must be a positive integer.");
        }
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        services.combat.playCast(ctx);

        const targets = services.targeting.resolve(ctx);
        if (targets.length === 0) return { ok: false, message: 'Nothing to swarm.' };

        const trail = ctx.visual?.trail ?? 'minecraft:critical_hit_emitter';
        const accent = ctx.visual?.accent ?? trail;
        /** @type {Map<string, number>} */
        const nextFree = new Map();

        for (let i = 0; i < params.bolts; i++) {
            const target = targets[i % targets.length];
            let id;
            try {
                id = target.id;
            } catch {
                continue;
            }
            const slot = i * params.intervalTicks;
            const delay = Math.max(slot, nextFree.get(id) ?? 0);
            nextFree.set(id, delay + params.sameTargetTicks);

            const fire = () => {
                const from = locationOf(ctx.player, 1.5);
                const to = locationOf(target, 1);
                if (from === undefined || to === undefined) return;
                // A slight upward bow so the volley reads as flight, not a laser.
                const mid = { x: (from.x + to.x) / 2, y: Math.max(from.y, to.y) + 1, z: (from.z + to.z) / 2 };
                const half = Math.max(2, Math.ceil(params.flightPoints / 2));
                services.particles.line(ctx.dimension, { id: trail }, from, mid, half);
                services.particles.line(ctx.dimension, { id: trail }, mid, to, half);
                services.particles.emit(ctx.dimension, { id: accent, count: 2, spread: 0.2 }, to);
                services.combat.strikeOne(ctx, target, {
                    damage: params.damage,
                    damageCause: params.cause,
                    igniteSeconds: params.igniteSeconds,
                    ignoreHitProtection: true,
                });
            };
            if (delay <= 0) fire();
            else services.fx.later(fire, delay);
        }

        const who = targets.length === 1 ? '1 target' : `${targets.length} targets`;
        return { ok: true, message: `${params.bolts} ${params.noun} → ${who}` };
    },
};
