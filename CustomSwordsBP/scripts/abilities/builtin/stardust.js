import { locationOf } from '../support.js';

/**
 * Stardust — every hit places a star; the third star becomes a constellation.
 *
 * Starfall Sword's passive. Marks are counted per target, per wielder, and
 * expire if the target goes `markTicks` without being hit again. The hit that
 * places the final mark detonates them all: `detonateDamage`, the binding's
 * effects, and a small starburst. Rewards staying on one target.
 *
 * Marks live in life-scoped player state keyed by target id, so they cost
 * nothing between hits and vanish when the wielder dies.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const stardust = {
    id: 'custom_swords:stardust',
    name: 'Stardust',
    description: 'Hits place star marks; the last mark detonates.',

    defaults: {
        damage: 1,
        cause: 'magic',
        marksToDetonate: 3,
        detonateDamage: 5,
        markTicks: 100,
    },

    validateParams(params) {
        const problems = [];
        if (typeof params.damage !== 'number' || params.damage < 1) problems.push("'damage' must be at least 1.");
        if (!Number.isInteger(params.marksToDetonate) || params.marksToDetonate < 2) problems.push("'marksToDetonate' must be at least 2.");
        if (typeof params.detonateDamage !== 'number' || params.detonateDamage <= 0) problems.push("'detonateDamage' must be positive.");
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        const target = services.targeting.resolve(ctx)[0];
        if (target === undefined) return { ok: false, message: 'No contact.' };
        let targetId;
        try {
            targetId = target.id;
        } catch {
            return { ok: false, message: 'No contact.' };
        }

        const report = services.combat.strikeOne(ctx, target, {
            damage: params.damage,
            damageCause: params.cause,
            applyBindingEffects: false,
        });
        if (!report.damaged) return { ok: false, message: 'The blow glanced off.' };

        const marks = services.state.update(ctx.playerId, 'life:stardust', undefined, (m) => (m instanceof Map ? m : new Map()));
        const entry = marks.get(targetId);
        const fresh = entry !== undefined && ctx.currentTick - entry.tick <= params.markTicks;
        const count = (fresh ? entry.count : 0) + 1;
        const at = locationOf(target, 1.2);

        if (count < params.marksToDetonate) {
            marks.set(targetId, { count, tick: ctx.currentTick });
            if (at !== undefined) {
                for (let s = 0; s < count; s++) {
                    const a = (s / params.marksToDetonate) * Math.PI * 2;
                    services.particles.emit(ctx.dimension, { id: ctx.visual?.trail ?? 'minecraft:endrod' }, { x: at.x + Math.cos(a) * 0.6, y: at.y + 0.6, z: at.z + Math.sin(a) * 0.6 });
                }
            }
            return { ok: true, message: `star ${count}/${params.marksToDetonate}` };
        }

        marks.delete(targetId);
        if (at !== undefined) {
            services.fx.animate(6, (_f, t) => {
                services.particles.ring(ctx.dimension, { id: ctx.visual?.trail ?? 'minecraft:endrod' }, at, 0.3 + t * 1.8, 10, t * 3);
            });
            services.sounds.playAt(ctx.dimension, 'star_detonate', at);
        }
        services.combat.strikeOne(ctx, target, {
            damage: params.detonateDamage,
            damageCause: params.cause,
            ignoreHitProtection: true,
        });
        return { ok: true, message: 'constellation!' };
    },
};
