/**
 * Feature flags for MVP rollout.
 * `COURSES_ENABLED` — recorded course catalog + lesson surfaces.
 * Flip `PUBLIC_AUTH_ENABLED` to true once custom SMTP for auth email is production-ready
 * (see supabase/README.md). Until then, existing accounts can still sign in if exposed elsewhere.
 */
export const COURSES_ENABLED = true;
export const ARTICLES_ENABLED = true;
export const PUBLIC_AUTH_ENABLED = false;
