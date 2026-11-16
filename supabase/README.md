# LMS schema (shared Supabase)

Recorded courses live in `lms_*` tables. They are **not** live `programs` / `participants`.

## Apply (order matters)

`lms_courses` must exist before the Nov 2026 admin/purchase migrations. If you see `relation "public.lms_courses" does not exist`, you skipped step 1.

Run in Supabase SQL editor (or via `digica-finance-dashboard` migrations — copies live there too), **in this order**:

1. [`20260818100000_create_lms_schema.sql`](migrations/20260818100000_create_lms_schema.sql) — creates `lms_*` tables + learner RLS  
2. [`20260818101000_seed_lms_courses.sql`](migrations/20260818101000_seed_lms_courses.sql) — seeds the 3 course plans  
3. Ensure `public.is_admin()` / `profiles` already exist (dashboard migration `20260814120000_profiles_rls_and_admin_role.sql`)  
4. [`20261115120000_lms_admin_and_purchase_fields.sql`](migrations/20261115120000_lms_admin_and_purchase_fields.sql) — admin write policies + purchase/ops columns  
5. [`20261115121000_clear_placeholder_lesson_videos.sql`](migrations/20261115121000_clear_placeholder_lesson_videos.sql) — clears seed `mov_bbb.mp4` placeholders

## Grant access (hybrid MVP)

Preferred: **digica-finance-dashboard → Entitlements** after WhatsApp payment (lookup by email, grant active entitlement).

SQL fallback:

```sql
insert into public.lms_entitlements (user_id, course_id, status, notes)
values (
  '<auth.users id>',
  '11111111-1111-4111-8111-111111111001', -- data-analyst-python
  'active',
  'WA payment ref …'
)
on conflict (user_id, course_id) do update
set status = 'active', notes = excluded.notes;
```

## Content & video ops (Digica)

1. **Outline** each course (modules/lessons, titles, durations, covers, outcomes).
2. **Record** without copyrighted music/clips. Keep **source MP4 backups** in a private team Drive (backup only — not the learner CDN).
3. Upload each lesson to YouTube as **Unlisted** on a Digica courses channel.
4. YouTube Studio → **Restrict embedding** to `https://digica-academy.web.id` (and `http://localhost:8000` for local tests).
5. Paste the YouTube URL/id into admin **Courses → lesson Video**. The LMS embeds via `youtube-nocookie` and does not show a raw “Open on YouTube” link.
6. After upload, check Studio **Copyright / Restrictions** before publishing the lesson.
7. **Pricing**: set `price_label` (and optional `price_idr`) per course; WhatsApp buy CTA uses the label.
8. **SMTP**: required before flipping `PUBLIC_AUTH_ENABLED` in the LMS (see below).
9. If a video is claimed/muted or leaks: re-upload Unlisted → update `video_url` in admin → learners keep the same entitlement.

## Admin access (manual, one-time per team member)

Prefer `profiles.role = 'admin'` (dashboard RLS). Legacy App Metadata may still exist for older finance policies:

```json
{ "role": "admin" }
```

Only promote Digica team accounts. LMS student signups must **not** receive admin.

## Production auth email (required)

The built-in Supabase sender (`mail.app.supabase.io`) is **not for production**. It allows about **2 emails per hour** for the whole project. Signup confirmation and password reset both count. Without custom SMTP, real users will hit `email rate limit exceeded`.

Do this in the **same Supabase project** the LMS uses (often owned by `digica-finance-dashboard`):

1. Create an account at a transactional provider (Resend, SendGrid, Postmark, AWS SES, or similar). Verify a Digica sending domain and SPF/DKIM/DMARC.
2. In the dashboard: **Authentication → Emails → SMTP Settings**. Enable custom SMTP and set host, port, user, password, sender name, and From address (for example `no-reply@digica-academy.web.id`).
3. **Authentication → Rate Limits**: raise the email send limit after SMTP is on (Supabase starts around 30/hour as a safety cap; set this to match expected signup + reset volume).
4. **Authentication → URL Configuration**: allow `https://digica-academy.web.id/auth/callback` (and local origin for testing).
5. Send a test signup and a test password reset to a non-team inbox and confirm the mail is from your domain.
6. Then flip `PUBLIC_AUTH_ENABLED` to `true` in `src/constants/features.ts` on the LMS.

Do not send marketing from the same From address or domain as Auth mail.

## Public program registration (LMS)

Canonical URL: `/r/{public_slug-or-code}`

- Legacy alias: `/programs/{identifier}` → redirects to `/r/...`
- API: `GET` / `POST` `/api/registration/{identifier}`

## Public program check-in (LMS)

Canonical URL: `/c/{public_slug-or-code}`

- Legacy alias: `/check-in/{identifier}` → redirects to `/c/...`
- API: `GET` / `POST` `/api/check-in/{identifier}`

Writes existing `attendance` and (workshops) `participants.secure_seat_interest`.
Point admin `NEXT_PUBLIC_PUBLIC_APP_URL` at the LMS origin
(`https://digica-academy.web.id`, or `http://localhost:8000` locally)
so copied registration/check-in links open here.

## Deferred

- Self-serve Midtrans/Xendit checkout + webhook → entitlements
- Lesson progress in the database (still localStorage)
- Paid video CDN (Bunny / Cloudflare Stream) if YouTube Content ID becomes painful
- Quiz, certificates, deep analytics
