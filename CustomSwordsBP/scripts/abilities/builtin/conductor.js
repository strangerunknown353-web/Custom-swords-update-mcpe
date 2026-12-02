/**
 * Conductor — every landed hit banks one charge.
 *
 * The passive half of Redstone Sword's circuit; `capacitor` spends what this
 * banks. Charge is life-scoped (dying empties it) and capped at `maxCharges`.
 * The current charge is flashed on the action bar after each hit so the player
 * always knows how loaded Overcharge is.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const conductor = {
    id: 'custom_swords:conductor',
    name: 'Conductor',
    description: 'Each hit stores a charge for your discharge ability.',

    defaults: {
        damage: 1,
        cause: 'magic',
        chargeName: 'redstone',
        perHit: 1,
        maxCharges: 10,
        showCharge: true,
    },

    validateParams(params) {
        const problems = [];
        if (typeof params.damage !== 'number' || params.damage < 1) problems.push("'damage' must be at least 1.");
        if (!Number.isInteger(params.maxCharges) || params.maxCharges < 1) problems.push("'maxCharges' must be a positive integer.");
        if (!Number.isInteger(params.perHit) || params.perHit < 1) problems.push("'perHit' must be a positive integer.");
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        const target = services.targeting.resolve(ctx)[0];
        if (target === undefined) return { ok: false, message: 'No contact.' };

        const report = services.combat.strikeOne(ctx, target, { damage: params.damage, damageCause: params.cause });
        if (!report.damaged) return { ok: false, message: 'The blow glanced off.' };

        const charge = services.state.addCharge(ctx.playerId, params.chargeName, params.perHit, params.maxCharges);
        if (params.showCharge) {
            const bar = '§c' + '|'.repeat(charge) + '§8' + '|'.repeat(Math.max(0, params.maxCharges - charge));
            services.feedback.actionBar(ctx.player, `§4Charge ${bar} §f${charge}/${params.maxCharges}§r`);
        }
        return { ok: true, message: `charge ${charge}` };
    },
};
