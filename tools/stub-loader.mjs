// Node module hook: maps the engine modules to local stubs.
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`
export async function resolve(spec, ctx, next) {
  if (spec === '@minecraft/server') return { url: ${JSON.stringify(new URL('./stubs/minecraft-server.mjs', import.meta.url).href)}, shortCircuit: true };
  if (spec === '@minecraft/server-ui') return { url: ${JSON.stringify(new URL('./stubs/minecraft-server-ui.mjs', import.meta.url).href)}, shortCircuit: true };
  return next(spec, ctx);
}`));
