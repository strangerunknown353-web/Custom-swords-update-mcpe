/**
 * Spellweave — casting a power charges your next few swings.
 *
 * Rune Sword's passive. The executor records every successful cast
 * (`state['last_cast']`). If this sword cast a power within `windowTicks`, the
 * next `charges` landed hits deal `bonusDamage` extra magic damage. Each cast
 * re-arms it once; swinging without casting does nothing extra. Alternate
 * casting and cutting.
 *
 * @type {import('../../core/types.js').AbilityDefinition}
 */
export const spellweave = {
    id: 'custom_swords:spellweave',
    name: 'Spellweave',
    description: 'After you cast a power, your next hits deal bonus magic damage.',

    defaults: {
        damage: 1,
        cause: 'magic',
        bonusDamage: 3,
        charges: 2,
        windowTicks: 200,
    },

    validateParams(params) {
        const problems = [];
        if (typeof params.damage !== 'number' || params.damage < 1) problems.push("'damage' must be at least 1.");
        if (!Number.isInteger(params.charges) || params.charges < 1) problems.push("'charges' must be a positive integer.");
        if (typeof params.bonusDamage !== 'number' || params.bonusDamage < 0) problems.push("'bonusDamage' must be non-negative.");
        return problems;
    },

    execute(ctx) {
        const { params, services } = ctx;
        const target = services.targeting.resolve(ctx)[0];
        if (target === undefined) return { ok: false, message: 'No contact.' };

        const last = services.state.get(ctx.playerId, 'last_cast', undefined);
        let woven = false;
        let left = 0;
        if (last !== undefined && last.swordId === ctx.sword.id && ctx.currentTick - last.tick <= params.windowTicks) {
            const weave = services.state.get(ctx.playerId, 'life:spellweave', undefined);
            const used = weave?.castTick === last.tick ? weave.used : 0;
            if (used < params.charges) {
                woven = true;
                left = params.charges - used - 1;
                services.state.set(ctx.playerId, 'life:spellweave', { castTick: last.tick, used: used + 1 });
            }
        }

        const report = services.combat.strikeOne(ctx, target, {
            damage: params.damage + (woven ? params.bonusDamage : 0),
            damageCause: params.cause,
            applyBindingEffects: woven,
            applyBindingParticles: woven,
        });
        if (!report.damaged) return { ok: false, message: 'The blow glanced off.' };
        return { ok: true, message: woven ? `spellwoven (+${params.bonusDamage}, ${left} left)` : 'strike' };
    },
};
