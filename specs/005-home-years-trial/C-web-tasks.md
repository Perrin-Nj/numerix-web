# C-web tasks: 14-day trial UX (web and admin)

Source: plan.md section C (UX). API enforcement stays dark; these changes are inert until the API sends `access_until` for a trial and 402 `subscription_inactive`.

## Decisions
- Parent banner is derived client side from `subscription.access_until` (parent view only). Shown only for plan `free`, not admin-marked, status not `canceled`. Paid, free-forever and canceled parents see nothing new.
- States by `daysLeft = ceil((end - now) / 1 day)`: >7 quiet info; 4..7 week; 2..3 soon; 1 last; <=0 or status `expired` expired. Week/soon/last/expired carry the "S'abonner" CTA. No dismissal state, no modal: one banner only, on the parent home.
- Date shown in the parent's browser time zone, locale date format (fr-CA first, then en-CA).
- Child wall: reuses the 402 `subscription_inactive` path in `useStartChapter`. Gate reuses the existing `ParentGate` (parent account password re-auth, same as "Espace parent" on MeScreen). No new math-sum gate. No price, "expired" or red error for the child.
- Word rule: `check-copy` bans trial/free/gratuit wording in every src message (owner decision 3), so even the parent banner says "acces/access" only; no "essai gratuit". Child wall stays neutral too.

## Tasks
- [x] T1 `src/features/parent/accessBanner.ts` pure state machine + vitest
- [x] T2 `AccessBanner.tsx` in ParentHome, messages fr-CA then en-CA
- [x] T3 `ParentWall.tsx` child wall in `useStartChapter`, child-safe `errors.subscription_inactive` copy
- [x] T4 vitest: banner thresholds/edges, forbidden words in child copy (json)
- [x] T5 admin bulk: grandfather_trial, reverse_grandfather, dry_run preview, end_free keep_reasons/force_block, result fields, confirm dialogs, i18n fr/en, request builder test
- [x] T6 lint, tsc, vitest, admin typecheck/lint/build

## Gaps / decisions for owner
- `ParentGate` is password based; a separate parent PIN does not exist (PIN is the child's). Owner decides if a parent PIN is wanted.
- Stars/progress on the wall are stated as "sauvegardes" in text only (no live counts).
