/**
 * Bonebreaker — hits harder the more armour the target hides behind.
 *
 * Bone Sword's passive: +`perPiece` damage for every armour piece the target
 * wears, capped at `maxBonus`. A naked zombie takes the base hit; a fully
 * kitted player or a piglin brute takes the lot. The anti-armour sword, in a
 * collection otherwise built from elements.
 *
 * Armour is read through `effects.armorPieces`, which treats anything it cannot
 * read as unarmoured.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const bonebreaker = {
    id: 'custom_swords:bonebreaker',
    name: 'Bonebreaker',
    description: 'Extra damage for every piece of armour the target wears.',

    defaults: {
        damage: 1,
        cause: 'entityAttack',
        perPiece: 1,
        maxBonus: 3,
    },

    validateParams(params) {
        const problems = [];
        if (typeof params.damage !== 'number' || params.damage < 1) problems.push("'damage' must be at least 1.");
        if (typeof params.perPiece !== 'number' || params.perPiece < 0) problems.push("'perPiece' must be non-negative.");
        if (typeof params.maxBonus !== 'number' || params.maxBonus < 0) problems.push("'maxBonus' must be non-negative.");
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        const target = services.targeting.resolve(ctx)[0];
        if (target === undefined) return { ok: false, message: 'No contact.' };

        const pieces = services.effects.armorPieces(target);
        const bonus = Math.min(params.maxBonus, pieces * params.perPiece);
        const report = services.combat.strikeOne(ctx, target, {
            damage: params.damage + bonus,
            damageCause: params.cause,
        });
        if (!report.damaged) return { ok: false, message: 'The blow glanced off.' };
        return { ok: true, message: bonus > 0 ? `armour cracked +${bonus}` : 'strike' };
    },
};
