/**
 * Feature flags for MVP rollout.
 * Flip `COURSES_ENABLED` to true when recorded courses are ready for public launch
 * (at least one published course with real lesson videos; incomplete courses stay draft).
 * `PUBLIC_AUTH_ENABLED` shows signup/login on the public LMS. New users get
 * `profiles.role = student` (admin access stays SQL-promoted only).
 */
export const COURSES_ENABLED = true;
export const ARTICLES_ENABLED = true;
export const PUBLIC_AUTH_ENABLED = true;
