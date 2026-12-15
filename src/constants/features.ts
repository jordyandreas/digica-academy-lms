/**
 * Feature flags for MVP rollout.
 * Flip `COURSES_ENABLED` to true when recorded courses are ready for public launch
 * (at least one published course with real lesson videos; incomplete courses stay draft).
 * Flip `PUBLIC_AUTH_ENABLED` to true once custom SMTP for auth email is production-ready
 * (see supabase/README.md). Until then, existing accounts can still sign in if exposed elsewhere.
 */
export const COURSES_ENABLED = false;
export const ARTICLES_ENABLED = true;
export const PUBLIC_AUTH_ENABLED = false;
