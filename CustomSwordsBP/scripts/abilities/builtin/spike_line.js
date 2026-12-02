import { flatDirection, locationOf } from '../support.js';

/**
 * Spike Line — a row of spikes that erupts outward along the ground.
 *
 * Bone Sword's signature. The line travels one block per `stepTicks`, so a
 * target at the far end is hit visibly later than one at your feet — the
 * eruption *reads* as moving, like evoker fangs. Everything inside the line's
 * width is struck once, as the spike under it rises, and launched upward.
 *
 * Candidates are found with a single sphere query around the line's midpoint
 * on the casting tick, then each is placed along the line by projection. Later
 * spikes only re-read positions, never re-query the world.
 *
 * Unlike `beam`, this never leaves the ground and ignores the view pitch: aim
 * is the direction you face, not where you look.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const spikeLine = {
    id: 'custom_swords:spike_line',
    name: 'Spike Line',
    description: 'Spikes erupt along the ground in front of you, launching what they hit.',

    defaults: {
        length: 8,
        /** How far either side of the line still counts as "on it". */
        width: 1.3,
        damage: 5,
        cause: 'entityAttack',
        /** Upward launch on hit. */
        launch: 0.8,
        stepTicks: 1,
        maxTargets: 8,
    },

    validateParams(params) {
        const problems = [];
        if (typeof params.length !== 'number' || params.length < 2 || params.length > 16) {
            problems.push("'length' must be between 2 and 16.");
        }
        if (typeof params.width !== 'number' || params.width <= 0 || params.width > 4) {
            problems.push("'width' must be in (0, 4].");
        }
        if (typeof params.damage !== 'number' || params.damage <= 0) problems.push("'damage' must be positive.");
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        const feet = locationOf(ctx.player);
        if (feet === undefined) return { ok: false, message: 'Nowhere to stand.' };
        services.combat.playCast(ctx);

        const dir = flatDirection(ctx.viewDirection);
        const mid = { x: feet.x + dir.x * (params.length / 2), y: feet.y, z: feet.z + dir.z * (params.length / 2) };
        const candidates = services.targeting.around(ctx, mid, params.length / 2 + params.width, params.maxTargets * 2);

        /** @type {Map<number, any[]>} block index -> targets rising at that spike */
        const bySpike = new Map();
        let onLine = 0;
        for (const target of candidates) {
            const at = locationOf(target);
            if (at === undefined) continue;
            const rx = at.x - feet.x;
            const rz = at.z - feet.z;
            const along = rx * dir.x + rz * dir.z;
            const across = Math.abs(rx * dir.z - rz * dir.x);
            if (along < 0 || along > params.length || across > params.width) continue;
            if (onLine >= params.maxTargets) break;
            onLine++;
            const step = Math.max(1, Math.ceil(along));
            const list = bySpike.get(step) ?? [];
            list.push(target);
            bySpike.set(step, list);
        }

        const trail = ctx.visual?.trail ?? 'minecraft:critical_hit_emitter';
        const accent = ctx.visual?.accent ?? trail;
        const knockback = { horizontal: 0.25, vertical: params.launch, direction: dir };

        for (let step = 1; step <= Math.ceil(params.length); step++) {
            const spikeAt = { x: feet.x + dir.x * step, y: feet.y, z: feet.z + dir.z * step };
            const rising = bySpike.get(step) ?? [];
            const erupt = () => {
                // A short column for the spike, wider dust at its base.
                for (let h = 0; h < 3; h++) {
                    services.particles.emit(ctx.dimension, { id: trail }, { x: spikeAt.x, y: spikeAt.y + 0.2 + h * 0.45, z: spikeAt.z });
                }
                services.particles.emit(ctx.dimension, { id: accent, count: 2, spread: 0.35 }, spikeAt);
                if (rising.length > 0) {
                    services.combat.strike(ctx, rising, {
                        damage: params.damage,
                        damageCause: params.cause,
                        knockback,
                        origin: feet,
                    });
                }
            };
            services.fx.later(erupt, step * params.stepTicks);
        }

        if (onLine === 0) return { ok: false, message: 'The spikes found nothing.' };
        return { ok: true, message: onLine === 1 ? '1 impaled' : `${onLine} impaled` };
    },
};
