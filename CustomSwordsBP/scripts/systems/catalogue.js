/**
 * Catalogue — v3.0.0. Read-only access to the registered swords and abilities
 * from inside an ability, for the one ability that needs it: Chaos Sword,
 * which casts *other swords'* powers.
 *
 * `contextFor` rebuilds an AbilityContext for a different binding exactly the
 * way the executor would — same presentation resolution, same defaults merge —
 * so a borrowed power looks, sounds and behaves like the original. Only the
 * caster, dimension, aim and services carry over from the Chaos cast.
 */

import { resolvePresentation } from '../core/visual_profiles.js';

const EMPTY = Object.freeze([]);

export class CatalogueService {
    /**
     * @param {{ swords: import('../core/sword_registry.js').SwordRegistry, abilities: import('../core/ability_registry.js').AbilityRegistry }} deps
     */
    constructor({ swords, abilities }) {
        this.swords = swords;
        this.abilities = abilities;
    }

    /**
     * A random selectable ('use') binding from any shipped sword except those
     * listed, paired with its sword.
     *
     * @param {readonly string[]} excludeSwordIds
     * @param {readonly string[]} [excludeAbilityIds]
     * @param {() => number} [rng]
     */
    randomUseBinding(excludeSwordIds, excludeAbilityIds = [], rng = Math.random) {
        const pool = [];
        for (const sword of this.swords.shipped()) {
            if (excludeSwordIds.includes(sword.id)) continue;
            for (const binding of sword.abilities) {
                if (binding.activation !== 'use') continue;
                if (excludeAbilityIds.includes(binding.abilityId)) continue;
                pool.push({ sword, binding });
            }
        }
        if (pool.length === 0) return undefined;
        return pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
    }

    /** @param {string} id */
    ability(id) {
        return this.abilities.get(id);
    }

    /**
     * @param {import('../core/types.js').AbilityContext} base
     * @param {import('../core/types.js').SwordDefinition} sword
     * @param {import('../core/types.js').AbilityBinding} binding
     * @param {{ effects?: readonly any[], knockback?: any, params?: Record<string, any> }} [overrides]
     */
    contextFor(base, sword, binding, overrides = {}) {
        const ability = this.abilities.get(binding.abilityId);
        if (ability === undefined) return undefined;
        const presentation = resolvePresentation(binding);
        return {
            ...base,
            sword,
            binding,
            targeting: binding.targeting ?? { type: 'self' },
            effects: overrides.effects ?? binding.effects ?? EMPTY,
            particles: presentation.particles,
            sounds: presentation.sounds,
            visual: presentation.profile,
            allowedTargets: binding.allowedTargets ?? ['any'],
            knockback: overrides.knockback ?? binding.knockback,
            params: { ...(ability.defaults ?? {}), ...(binding.params ?? {}), ...(overrides.params ?? {}) },
        };
    }
}
