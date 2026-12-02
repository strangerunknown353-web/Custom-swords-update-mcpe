import { locationOf } from '../support.js';

/**
 * Refraction — a chance for the blow to split and strike a second enemy.
 *
 * Mirror Sword's passive. On a landed hit, with probability `chance`, the
 * nearest *other* enemy within `splashRadius` of the target is struck for
 * `splashFraction` of the sword's melee damage, drawn as a refracted beam of
 * light from one to the other.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const refraction = {
    id: 'custom_swords:refraction',
    name: 'Refraction',
    description: 'Hits may split, striking a second nearby enemy.',

    defaults: {
        damage: 1,
        cause: 'magic',
        chance: 0.2,
        splashFraction: 0.5,
        splashRadius: 4,
    },

    validateParams(params) {
        const problems = [];
        if (typeof params.damage !== 'number' || params.damage < 1) problems.push("'damage' must be at least 1.");
        if (typeof params.chance !== 'number' || params.chance < 0 || params.chance > 1) problems.push("'chance' must be 0..1.");
        if (typeof params.splashFraction !== 'number' || params.splashFraction <= 0 || params.splashFraction > 1) {
            problems.push("'splashFraction' must be in (0, 1].");
        }
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        const target = services.targeting.resolve(ctx)[0];
        if (target === undefined) return { ok: false, message: 'No contact.' };

        const report = services.combat.strikeOne(ctx, target, { damage: params.damage, damageCause: params.cause });
        if (!report.damaged) return { ok: false, message: 'The blow glanced off.' };
        if (Math.random() >= params.chance) return { ok: true, message: 'strike' };

        const from = locationOf(target, 1);
        if (from === undefined) return { ok: true, message: 'strike' };
        let targetId;
        try {
            targetId = target.id;
        } catch {
            return { ok: true, message: 'strike' };
        }
        const second = services.targeting.around(ctx, from, params.splashRadius, 4).find((e) => {
            try {
                return e.id !== targetId;
            } catch {
                return false;
            }
        });
        if (second === undefined) return { ok: true, message: 'strike' };

        const to = locationOf(second, 1);
        if (to !== undefined) services.particles.line(ctx.dimension, { id: ctx.visual?.trail ?? 'minecraft:endrod' }, from, to, 8);
        const melee = (ctx.sword.item?.attackDamage ?? 6) + 1;
        services.combat.strikeOne(ctx, second, {
            damage: Math.max(1, melee * params.splashFraction),
            damageCause: params.cause,
            ignoreHitProtection: true,
        });
        return { ok: true, message: 'refracted' };
    },
};
