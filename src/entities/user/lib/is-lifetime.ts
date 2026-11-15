const LIFETIME_THRESHOLD_MS = 50 * 365 * 86_400_000

export const isLifetime = (u: { premiumUntil: Date | null }) =>
  !!u.premiumUntil &&
  u.premiumUntil.getTime() - Date.now() > LIFETIME_THRESHOLD_MS
