/**
 * Guardians — v3.0.0. The one place the framework reacts to a *player being
 * hurt*, rather than to a player acting.
 *
 * Two abilities need it:
 *
 * - **Reflect** (Mirror Sword): for a few seconds, part of every melee hit the
 *   wielder takes is sent back to whoever dealt it.
 * - **Blazing Rebirth** (Phoenix Sword): an armed blessing that, the moment the
 *   wielder drops below a health threshold without dying, heals them and
 *   erupts in flame.
 *
 * Abilities install a *guard* in `PlayerStateStore` (life-scoped, so death
 * clears it) and this system — one `entityHurt` subscription filtered to
 * players — calls each live guard's `onHurt`. The guard owns all the logic,
 * including its own damage, which goes through the normal combat layer with
 * the original casting context, so PvP rules and target filters still apply.
 *
 * Damage caused by thorns is never reflected again: two Mirror wielders
 * reflecting at each other would otherwise loop forever.
 */

import { world } from '@minecraft/server';

export class GuardianSystem {
    /**
     * @param {{ state: import('../core/player_state.js').PlayerStateStore, clock: () => number, log: any }} deps
     */
    constructor({ state, clock, log }) {
        this.state = state;
        this.clock = clock;
        this.log = log;
    }

    /** Subscribes once. Safe to call in early execution. */
    subscribe() {
        try {
            world.afterEvents.entityHurt.subscribe((event) => this.onHurt(event), { entityTypes: ['minecraft:player'] });
            return true;
        } catch (error) {
            this.log.warn('Guardians unavailable (entityHurt subscription failed):', error);
            return false;
        }
    }

    /**
     * @param {{ hurtEntity: any, damage: number, damageSource: { cause: string, damagingEntity?: any } }} event
     */
    onHurt(event) {
        const player = event.hurtEntity;
        let playerId;
        try {
            if (!player?.isValid) return;
            playerId = player.id;
        } catch {
            return;
        }
        const guards = this.state.activeGuards(playerId, this.clock());
        if (guards.length === 0) return;

        let healthAfter = 0;
        try {
            healthAfter = player.getComponent('minecraft:health')?.currentValue ?? 0;
        } catch {
            healthAfter = 0;
        }
        const hurt = {
            attacker: event.damageSource?.damagingEntity,
            damage: Number(event.damage) || 0,
            healthAfter,
            cause: String(event.damageSource?.cause ?? 'none'),
        };
        for (const [name, guard] of guards) {
            try {
                if (guard.onHurt(hurt) === true) this.state.removeGuard(playerId, name);
            } catch (error) {
                this.log.debug(`Guard '${name}' failed:`, error);
            }
        }
    }
}
