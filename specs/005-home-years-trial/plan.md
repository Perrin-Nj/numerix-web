# Spec 005 plan v2 (after 3 independent reviews): short home, years 5-6, 14-day trial then pay

Reviews: product/UX (approve with changes), curriculum/rollout (reject as drafted), API/billing (reject as drafted). All blockers folded in below.

## Order (each step shippable, revertible)
1. A  Short home (web only).
2. B0+B1  Validator rules and plumbing to grade 6, zero visible change (all worlds stay grade_max=4).
3. C-dark  Payments built dark (Stripe test mode), effectiveAccess, grandfather action with dry run, notices. Enforcement stays off.
4. B2-B4  Grade 5-6 content, one world at a time, text worlds first.
5. C-enable  Owner-approved: notice, then grandfather, then enforce.
6. B-scenes  Grade 5-6 for espace/echecs/medecine later (needs approved 3D scenes).

## A. Short home
- Home = greeting, ContinueCard (biggest tap target, above the fold), one horizontal row: max 4 world tiles (min 88px, touch 48px+, last-played first, next tile peeks, arrow hint) + "Tous les mondes" tile, streak/goal, daily quest, MenuTiles max 4. Remove stacked WorldTeasers.
- recent_cards: server cap 4 (API home handler) + icon tile "Toutes mes cartes" to /play/collection.
- Journey: grade badge headers (big digit + stars); render current grade and next grade; "annees precedentes" chip; never collapse a grade being replayed; auto-scroll to current quest; lazy render.
- Tests: vitest bounded-length; Playwright at 390x844: home height <= 2.5 screens with 12 worlds, 200 cards, 6 quests; update home-sections.mjs and tour target #tour-worlds.

## B. Years up to 6
- B0 Add validator rules that do not exist today: grade_floor and band_order (min/median difficulty per world/skill/grade strictly rising g4<g5<g6; quest k+1 harder than k within a grade) with negative fixtures. Fix Q1 "grades 1 to 4" loop.
- B1 Raise caps to 6 with table tests: platform_children.go:78,173; validate.go:1214; adminapi/content.go:933; matrix_test.go:69; apply_test.go:341; OpenAPI (both repos, identical copies, regen api.gen.go and schema.d.ts, CI diff check); ChildForm.
- NO global max_grade. Gate per world by data: worlds.grade_max raised only when Q1 + ramp rules pass for that world. ChildForm offers a grade only if some chosen world serves it; other years show "Bientot". A child whose grade exceeds a world's grade_max is served grade_max (no progress deleted). Fail closed: launch worlds only; scene-only worlds excluded for grade>4 (pickSceneOnly must not silently widen).
- Go simulation test: in launched worlds a g5/g6 child is never served a question with grade < child_grade-1.
- Promotion: new parent-gated "Passer en annee N" action on the child card (edit path does not exist today; build it), progress and stars kept, track not reset; end-of-year suggestion when all quests of the grade are done; never auto-promote. Test: g4 child with full track.
- Launch set (proposal, owner may change): francais, english, histoires first (each >=20 published per grade 5 and 6, plus matrix rows, misconceptions, 4 quests per grade with bands). Then other text worlds one by one. Quests per world become 24 (4 per grade x 6).
- Content rule: grade 5 harder than 4, 6 harder than 5, and quest k+1 harder than k.

## C. 14-day trial, then everyone pays
- Reuse existing model: TrialDays=14, unpaid_policy (block = enforce). No new paywall_enforced flag. Add platform.paywall_starts_at. One function effectiveAccess(now) used by game, public view, admin view; one injected clock.
- Gate fix: NextBeat gates mid-session today (game_session.go:412). Gate only when no beat is open; an in-progress chapter always finishes; never gate mid-question. Tests: expire mid-session, open beat completes, next session gets 402.
- Grandfather = audited admin action "grandfather_trial" with dry_run, CSV preview, not a SQL migration: set trial_ends_at = max(existing, T0+14d), T0 stored once in appconfig (re-run is a no-op); scope status in (trial,expired,unpaid), no provider_ref, plan free; never touch active or canceled-with-future-end; do not reuse bulkExtend (creates fake paid rows). Backup table migration_backup(parent_id, old_status, old_trial_end, old_json, bulk_id) + reverse action + SQLite file copy first. Never shorten a trial.
- free_access grants: do NOT end all. Preview list; whitelist pilot/founder/reviewer by reason; owner confirms; end_free is a separate reversible bulk after grandfather, own bulk_id. Fix end_free stale trial_ends_at blocking.
- Stripe (test mode first): unique(parent_id) after dedupe; payment_events(event_id PK,...); webhook raw-body signature (5 min tolerance), insert event first (duplicate = 200), ignore out-of-order, 5xx on failure; events: checkout.session.completed, invoice.paid (period_end from provider), invoice.payment_failed (keep access during retries), customer.subscription.updated/deleted, refund/dispute policy; stripe_customer_id column; metadata = parent_id only (no child data); remove 30/365 hard-coded path in production; trim payment methods to what Checkout supports.
- Tax/law (owner decisions, flagged): CAD 8.99/89.90 tax-inclusive or Stripe Tax (GST/QST); French-first terms; no card required for trial, explicit opt-in to pay; email + in-app notice at least 7 days before the wall; cancel path, refund text, updated Terms/Privacy.
- UX: keep neutral public contract; expose parent-only access_until and derive "X jours restants" client-side (banned-term tests stay green for child/public views); one calm banner from day 14 to 8, stronger at 7/3/1 with subscribe CTA, no blocking interstitial before expiry. Child wall: short copy, no money or "expired", mascot, "Demande a un parent de continuer l'aventure", parent gate (PIN, not a simple sum), progress stays visible as "sauvegardes", reuse 402 classifier; reminders idempotent per (parent, threshold).
- Enforcement rule: never enabled until a Stripe test cycle (purchase, webhook, renewal, cancel) passes, then one real live payment; devPayments unreachable in prod; reject unpaid_policy=allow once live.
- Enable order: announce banner, email, then grandfather, then enforce. Rollback = policy back to allow; trials are never shortened.

## Tests before PR and prod
Go: caps 1..6 tables, gamePlayAllowed matrix (trial/expired/active/canceled/free/free-ended x block/allow, start vs NextBeat), grandfather idempotence/backup/reverse, webhook bad signature/replay/out-of-order/refund, plLoadSub race, public view never contains trial/days_left. Web: vitest ChildForm per world, home bounded, banner; Playwright home height, g5 child plays each launched world (no question grade < 4), live regression on a copy of production data, seed dry-run diff proving zero change after B1. All before each PR and before prod; owner Approve for deploys, seed apply, and billing enable.
