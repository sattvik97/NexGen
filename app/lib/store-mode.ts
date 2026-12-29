export function isStoreEnabled(env: Env): boolean {
  return 'NEXGEN_STORE_ENABLED' in env && env.NEXGEN_STORE_ENABLED === 'true';
}