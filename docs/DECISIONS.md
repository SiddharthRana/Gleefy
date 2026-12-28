# Decisions

Short, dated records of non-trivial choices. Newest first.

## 2026-11-15 — Dream Team, a blind-draft game

**A fifth game: Dream Team.** Inspired by the "blind draft" format popular in short videos (pick a random character card, lock it into a team role, argue whose team wins). Two sides pass the phone: flip a card, place it in an empty role, one skip each. Then the room votes role by role, and hidden 1–10 card stats give a second "stats verdict" so the ending can be argued from both sides.

**No real franchise characters.** Naruto, Marvel, DC and One Piece characters are copyrighted and trademarked, so the app ships only original or public-domain decks: **Anime Archetypes** (free; original trope characters like The Hothead Hero and The Lazy Genius) and **Myths & Legends** (Premium; public-domain gods and heroes, avoiding figures still widely worshipped). Players who want their favourite show use **custom decks** (Premium): typed on the device, kept on the device, judged by the room only.

**Its own flow, shared engine.** Dream Team isn't a `GameMode` (no party packs or share links yet); it has its own routes and session. The rules live in `packages/game-engine/src/dream-team.ts` with a Dart port checked by shared vectors, and it counts for XP; the "Try Them All" trophy now includes it.

## 2026-11-11 — Icon: a phone in a party hat

**The grinning face is replaced by a phone wearing a party hat**, because the face didn't land with the owner and the phone says what Gleefy is: party games on one phone. It is flat vector art (chunky ink outline, hard offset shadow, no shading): a white phone tilted left, a purple screen with a big gold star and confetti, and a striped party hat at a jaunty angle, on the same gradient tile with sunburst and confetti. It was chosen from four concepts (party popper, party G, party phone, game spinner) because it stays clear at 24 to 48 px and is about the product. `scripts/brand-icons.mjs` still generates every icon from this one drawing; it now also writes the coming-soon page's logo and icons.

**Premium shows as a badge, not a button.** Once an account has Premium, the website header and the app's home screen show a gold PREMIUM tag beside the wordmark (like a subscription badge on a logo), and the upgrade pill and unlock buttons give way to "unlocked" messages.

## 2026-11-08 — Renamed to Gleefy, with a new icon

**The product is now Gleefy, at gleefy.party.** The mirthmix domains were taken. Short coined names were checked against WIPO's Global Brand Database (classes 9, 28 and 41), the Play Store and the web: "Gleefy" had no trademark anywhere and no app of that name, while the alternatives clashed (Jollo and Mirthy have class-41 registrations, Yippo and Gigzo class-28 ones, and two apps are already called Mimzo). `.party` costs about $5 a year to keep on Cloudflare. Everything was renamed: packages (`@gleefy/*`, Dart `gleefy`), the app ID `com.gleefy.app`, the deep link `gleefy://auth-callback`, the Play product `gleefy_premium_unlock`, storage keys and copy. Nothing had shipped, so no migration was needed. The GitHub repository (now SiddharthRana/Gleefy) and the local folder were renamed afterwards, and gleefy.party was bought. Earlier entries below keep the old name. The design-token prefixes followed: the `--mm-*` CSS variables became `--gf-*`, and the `Mm*` Dart classes (`MmSpace`, `MmPalette`, `MmColorsLight`…) became `Gf*`.

**New icon: a grinning party face.** A shaded cream face with happy closed eyes, rosy cheeks, a big toothy grin, a shine highlight and a soft drop shadow, tilted a little and wearing a polka-dot gold party hat. Behind it is a sunburst with a warm glow on the brand gradient, plus confetti and sparkles, the way game icons fill the tile with energy. The character fills the tile but stays inside every mask (Android circles and squircles, iOS corners), and it reads at 48 px. One drawing, `scripts/brand-icons.mjs`, generates every icon (Play Store, Android adaptive layers and legacy icons, iOS app icons, website favicon and Apple touch icon) plus the in-app images (the header mark and the large icon on the first onboarding page), rasterised with Playwright's Chromium. The website `Logo` uses the generated `public/logo.svg`.

## 2026-11-08 — Game-style site and app, progress, worldwide content

**XP, levels, a daily streak and trophies, on the device only.** Inspired by how games keep players coming back, and by game sites like Jackbox, Gartic Phone and skribbl (chunky buttons, a doodle lobby wallpaper, a mascot row, bold game cards). Finishing a game earns 10 XP + 2 per round (capped at 30 rounds) + 5 for the first game of the day + 15 for a perfect Trivia game; level L needs 25 × L × (L − 1) XP in total. Nine trophies. The rules live in `packages/game-engine/src/progress.ts` with a Dart port checked against `test-vectors/progress.json`, like the game engines. Progress is stored in shared preferences (app) and localStorage (website) and never sent anywhere, so it needs no account and keeps the privacy promise. _Rejected:_ server-side progress or leaderboards (would need accounts for everyone).

**The header promotes Premium, not sign-in.** Playing never needs an account, so a "Sign in" link on every page sent the wrong message. The header shows a gold Premium pill (and a level chip once you've played); sign-in lives on the Premium and Account pages and in the app's Settings.

**Worldwide content.** The four India-only categories (Desi Days, Desi Picks, India trivia, Desi Food) became Around the World, Big Debates, Around the World trivia and World Food, and India-centred items in worldwide categories were swapped for international ones. The `region` field stays, so clearly labelled country packs can come back later.

## 2026-11-07 — Premium becomes a one-time unlock; Weblume's payment fixes; Google sign-in

**Premium is a one-time $2.99 unlock, not a subscription.** The owner asked for a minimal price because many players won't pay for party games, and chose a one-time unlock over $0.99–$1.99 subscriptions. A party game is an occasional purchase, "yours to keep" is easy to say yes to, and at $2.99 store fees stay reasonable (Play 15%, Dodo ≈ 4% + 15¢). Prices are set in US dollars; cheaper local prices (for example ₹99 in India) are per-country overrides in Play and Dodo, not code. _Rejected:_ $0.99/month (fees take ~20% on the web and buyers still face a subscription), keeping $2.99/$19.99 subscriptions.

**Same tables and pipeline, one-time products.** A purchase is still a row in `subscriptions`, now with `billing_interval = 'one_time'`, status `active` and no end date (`refunded` takes it away, `on_hold` = payment pending). Play uses a non-consumable one-time product verified with `purchases.products` and acknowledged server-side; RTDN `oneTimeProductNotification` and `voidedPurchaseNotification` keep it current. Dodo uses a one-time product: `payment.succeeded` grants, `refund.succeeded` and `dispute.lost` revoke. The account API reports `lifetime` and a `purchases` list. _Rejected:_ renaming the table (touches every query before launch for no behavioural gain).

**Dodo only on the web; Paddle removed.** Same choice as Weblume (2026-11-04): Dodo accepts Indian sellers, supports UPI and costs far less on small payments; Paddle routes products under $10 to custom pricing. Ported with Weblume's later fixes: payer-email matching when metadata isn't echoed, failed checkouts shown as failed (Dodo's `status` on the return URL), animated result cards, listing only purchases that matter, and a pricing page that stops waiting after 10 seconds.

**Sign in with Google, or an email code.** The owner found no visible way to sign in: it was hidden inside Premium and absent in builds without accounts. Now Settings has a "Sign in" row, the website header has "Sign in", and both offer "Continue with Google" (Supabase OAuth with PKCE; the app returns through `mirthmix://auth-callback`, which the router ignores via `onEnter` so the current screen stays) next to the existing email code. The 18+ declaration applies to both. The button is behind `AUTH_GOOGLE_ENABLED` until the Google provider is set up. _Rejected:_ native Google Sign-In with ID tokens (needs per-platform OAuth clients and SHA fingerprints; Weblume uses the browser flow), Google only (people without Google accounts couldn't buy on the web).

**App session in the Keystore, refreshed before API calls** (both from Weblume): `flutter_secure_storage` holds the Supabase session and PKCE verifier; requests wait for a refreshed token and retry once after a 401.

**A one-time unlock stays on offline for good.** The 3-day offline grace only made sense for paid periods; a refund still takes Premium away the next time the phone is online.

## 2026-11-03 — Game-feel motion

**Short, springy, and off under reduced motion.** The website gets 3D "sink-in" buttons, lifting cards, bouncing picks, bumping counters, a filling vote split, a right-answer pulse and wrong-answer shake, flipping clues, popping points and a confetti burst on results, all in `globals.css` under `prefers-reduced-motion: no-preference`. The app gets the same ideas through `lib/widgets/motion.dart` (`Pressable`, `Bump`, `StaggerIn`, `PopIn`, `Shake`, `Confetti`), each checking the system setting and the in-app Reduce motion switch. Every animation is one-shot except the hero's drifting dots on the website, so widget tests still settle and the accessibility wait skips only looping animations.

**Pages are dealt in like cards.** In the app, every route uses `GamePage` (a go_router `CustomTransitionPage`): the new page rises a little and grows from 92% with a slight overshoot while the page underneath shrinks back; back plays it in reverse (420 ms in, 300 ms out). It's set per route rather than through the theme, because go_router falls back to transition-less pages when it can't detect a `MaterialApp` (as in the test harness). Reduce motion or the system setting makes pages appear instantly.

**The vote-split fill darkens rather than lightens** the option colour, so it only ever raises the contrast of the white text on top. _Rejected:_ a library (Framer Motion, flutter_animate): the effects are small and a dependency would add weight for little gain.

## 2026-11-03 — Closing the gaps after Phase 5

**Custom questions are merged into the content, not a separate mode.** `contentProvider` now combines the bundled packs (`bundledContentProvider`) with the person's questions as a free "My questions" category, so pools, saved games, results, favourites and party packs work unchanged. Its region (`mine`) keeps it out of Quick play and default selections. Only the two-choice games get custom questions: trivia and clue cards need more structure than a party host will type.

**A small built-in word filter**, not a library. It covers common English and Hindi/Hinglish swear words and slurs, look-alike spellings and simple endings, matching whole words so "Scunthorpe" or "cocktail" pass. Custom questions never leave the phone, so this is a guard rail, not moderation.

**The web player asks the API, then deals.** `usePremium` reads `/v1/me`; a shared link with premium categories waits for that answer so a game never re-deals mid-play. Without Premium, premium categories are left out with a note rather than refusing the whole link.

**Signed-in e2e tests use a fake Supabase address** (`build:e2e`) and a seeded browser session plus a mocked `/v1/me`, as Weblume does, instead of skipping the signed-in paths.

**Sentry stays optional and scrubbed.** Ported from Weblume: the API reports only unexpected 5xx errors with the route pattern; the website loads Sentry only with a DSN and drops console and click breadcrumbs. An e2e test checks pages make no third-party requests by default.

**One analytics prompt, after a finished game**, never at launch or mid-game, and never again once answered. Nothing is sent before a "yes".

## 2026-11-03 — Phase 5 polish and launch prep

**New content is mostly premium.** The packs were about 85% free against the ~60% target, so new categories went to premium where possible: This or That, Trivia and Guess now sit at 60% free. Would You Rather stays at 80% free; taking existing free categories away before launch felt worse than missing the ratio there.

**Trivia stays `self-checked` until a second person reviews it.** The spec requires `verified`, which by definition needs someone other than the author. Instead of marking our own work verified, a CSV review sheet (`pnpm content:review` / `content:mark-verified`) makes the review a spreadsheet job. _Rejected:_ hiding unverified questions now (it would ship 0 trivia).

**Analytics: PostHog over plain HTTP, opt-in only.** BUILD_PROMPT §2 allows "PostHog or none". The capture API needs no SDK, so the app gains almost no size and nothing runs unless the build has a key _and_ the person turns it on. Consent everywhere (not only EU/UK) keeps one simple rule. Error reports go to PostHog as `$exception` events instead of adding Sentry (one vendor, no native SDK). The website stays analytics-free. _Trade-off:_ few people may opt in, so the data will be thin.

**Accounts are 18+ by self-declaration.** BUILD_PROMPT §0 and India's DPDP Act: under-18s would need verifiable parental consent, so sign-in asks people to confirm they're 18 or older. Free play needs no account and no age gate beyond the 13+ guidance.

**Game guides are one static route.** `/games/[mode]` renders every mode's guide from shared data (`lib/guides.ts`) with real counts, so adding a mode is data, not a page. Trivia samples sort their choices, because packs list the right answer first.

**Guides in MDX**, as BUILD_PROMPT §2 specifies; two real guides rather than thin SEO pages.

## 2026-10-31 — Deploy pipeline

**One workflow, three approval-gated deploys.** The CI workflow ends with `deploy-backend`, `deploy-web` and `deploy-android` jobs on `main`. Each needs every check to pass and waits on a GitHub environment with required reviewers, so a green build shows "Review deployments" and each target ships only when approved. _Rejected:_ a separate deploy workflow triggered by `workflow_run` (harder to follow, and approvals would sit on a different run).

**Off until configured.** Each deploy job also needs a repository variable (`DEPLOY_BACKEND`, `DEPLOY_WEB`, `DEPLOY_ANDROID`) set to `true`, so `main` stays green before any account exists.

**Backend = Supabase migrations + Fly.io.** Supabase can't run the NestJS API, so the API runs as a container on Fly.io (Weblume's guide also suggests Fly). Migrations run first in the same job (`supabase db push`), so the database is never behind the code. One machine always runs, because webhooks arrive at any time.

**The website is a static export on Cloudflare Pages.** Every page was already prerendered and the web player runs in the browser, so `output: 'export'` loses nothing. Cloudflare's free plan allows commercial use, where Vercel's Hobby plan doesn't (Pro is $20 per seat per month). Security headers moved from `next.config.ts` to `public/_headers`, and the e2e tests run against `wrangler pages dev`, so headers, clean URLs and 404s are tested as Cloudflare serves them. CI builds the files from the commit that passed the checks and uploads them with `wrangler pages deploy`. _Rejected:_ Vercel (cost once Premium is on sale), and OpenNext on Workers (only needed if the site needs a server).

**Android: version code = workflow run number;** Google Play's `internal` track by default. The first upload is manual (Google's API can't create an app). No App Store job until iOS is in scope.

**Main builds never cancel each other.** Branch builds still cancel older ones, but a deploy must not be cut off half way, and a build waiting for approval mustn't block the next one.

## 2026-10-31 — Phase 4 payments

**Weblume's billing module, ported nearly unchanged.** `apps/api` copies Weblume's NestJS billing code (Play verify + acknowledge + RTDN, Paddle/Dodo adapters, `SubscriptionStore` as the single writer, webhook ledger, out-of-order guard, `billing` kill switch) with the plan renamed `starter` → `premium` and the scan features left out. The Flutter purchase gateway and controller are ported too. _Rejected:_ RevenueCat, a rewrite, or a second web provider at once.

**One entitlement, `premiumContent`.** Premium unlocks premium categories in every mode. "Advanced customisation" and "longer sessions" from BUILD_PROMPT §11 aren't built, so they aren't entitlements yet; adding one is a field in `packages/plans` plus the check where it's used.

**`packages/plans` instead of Weblume's `packages/shared`.** MirthMix already has content and engine packages; plans and access rules are the only billing code the API and website share, so they get a small package of their own.

**Purchasers sign in with an email one-time code.** No passwords to reset and no deep links to configure; the same flow works in the app (`signInWithOtp` / `verifyOTP`) and on the website. Weblume uses email + password; a party game's buyers sign in rarely, so a code is simpler. _Rejected:_ Google sign-in (needs OAuth client setup per platform) for v1.

**The API says when to re-check (`validUntil`), and the app adds a 3-day offline grace.** The app caches the last verified answer (user id, premium, `validUntil`, checked at) and keeps Premium until the end of the paid period plus 3 days without a connection, so it doesn't vanish at a party with bad signal. Any successful refresh replaces the cache, so a refund, cancellation or the kill switch takes effect as soon as the phone is online; 401/403 signs out and drops it. A cache for another user id is ignored. _Trade-off:_ the cache lives on the phone and premium content is in the bundle, so a rooted phone could unlock it; acceptable for v1 per §11.

**Account deletion in the app and on the website.** Google Play requires in-app deletion for apps that create accounts. Deletion disables the account at once and removes the Supabase auth user (subscriptions cascade); without `SUPABASE_SECRET_KEY` it stays pending and the hourly maintenance retries. Store subscriptions aren't cancelled automatically; both UIs say to cancel first.

**Maintenance on a timer, not pg-boss.** Weblume runs retention in a pg-boss worker because it already has scan jobs. MirthMix's only periodic work is purging webhook payloads after 30 days and retrying deletions, so an hourly `setInterval` (unref'd, idempotent) is enough.

**The web player stays free-only for now.** Unlocking premium categories in `/play` for web subscribers needs the player to check the entitlement; it's a small follow-up, not needed to sell Premium.

**Premium is visible but honest when unconfigured.** A build without `--dart-define`s, or a website without Supabase, says Premium isn't available instead of hiding it, and every free feature works without any backend.

## 2026-10-30 — Phase 3 web player and sharing

**A share link carries the setup and the seed, nothing else** (base64url JSON, validated strictly on decode). No server, no rooms, no personal data; two devices opening the same link get the same deal. _Rejected:_ short links stored server-side (needs a backend and storage).

**The web player is one client component using the shared engine and packs.** Pages stay static; only `/play` hydrates. Web play is single-group for now (no names or timers).

**App Links open `/play?c=` in the app** via an `autoVerify` intent filter; the domain and signing fingerprint are placeholders until the domain exists.

## 2026-10-30 — Phase 2 core modes

**This or That reuses the two-choice engine.** It is Would You Rather with a different pack and UI: one tap reveals for the room, or the vote cap equals the number of players when passing the phone, so vote _i_ is player _i_'s pick. Rounds now store their votes so "most in sync" can be computed. _Rejected:_ a separate engine (duplicate logic in two languages).

**Trivia choices are shuffled per question with `seed + dealIndex + 1`.** Every pack lists the correct answer first; the engine never shows that order. The seed keeps the order reproducible for vectors and share links.

**Scoring:** Trivia gives 100 for a correct answer plus `floor(50 × timeLeft / limit)`; Guess gives 3/2/1 by clues used. Integer maths only, so Dart and TypeScript agree.

**Players and teams are one list of names.** Trivia and Guess treat each name as a team taking turns; with no names, the group plays together. Names are snapshotted with the session so editing the list mid-game can't relabel scores.

**Countdowns count ticks, not wall-clock time,** and stop while the app is hidden, so a phone call never costs a turn. The countdown isn't persisted; after a process kill the question's timer restarts.

**Favourites, recents and party packs share one model** (`SavedGame` = a name plus a list of `GameSetup`s). A favourite is one setup, a party pack is several. Party packs use each mode's free categories.

**Trivia review status has three levels** (`draft`, `self-checked`, `verified`). Drafts never ship. The starter questions are `self-checked`; a human must verify them before launch.

**Guess the Answer shows the answer to the reader.** The reader must know it to judge guesses; the card is labelled "Reader only".

## 2026-10-30 — Phase 1 foundation

**Same stack and payment design as Weblume.** The owner asked for the latest tech and for payments to match the Weblume app. MirthMix copies Weblume's monorepo layout, tooling (pnpm 10, Node 22, ESLint 10 flat config, Prettier, Vitest 5, Playwright + axe), design-token pipeline and CI shape. Phase 4 will port Weblume's billing module: Google Play Billing verified by a NestJS API (subscriptionsv2, server-side acknowledge, RTDN) plus a Merchant of Record on the web (Paddle or Dodo, chosen by `WEB_PAYMENT_PROVIDER`). _Rejected:_ RevenueCat, which v2 of the prompt had considered; consistency with Weblume wins and that code is already written and tested.

**TypeScript 6.0, not 7.0.** TypeScript 7.0.2 is out, but typescript-eslint 8.72 supports `<6.1.0`. Move up when typescript-eslint does.

**No backend in Phase 1.** Everything runs on the device; the NestJS API and Supabase arrive with billing in Phase 4. Nothing in Phase 1 needs a server.

**Content tier lives on the category, not on each question.** A category is free or premium as a whole, which is how players will see it. Game logic never reads the tier; only setup (through `premiumProvider`) does.

**Premium is locked, not hidden, in Phase 1.** The premium "Time Travel" category is visible with a lock and "coming soon", so the separation is tested now. `premiumProvider` returns false until Phase 4, when it will come from server-verified entitlements only.

**Single source for content, copied into the app.** `pnpm content:sync` copies packs to `apps/mobile/assets/content/`; `pnpm content:validate` fails if the copy is stale. _Rejected:_ a Flutter asset path outside the app folder (Flutter doesn't allow it) and a symlink (breaks on Windows and in some CI caches).

**Zod 4 schema, JSON Schema generated from it.** One definition drives runtime validation and editor autocompletion (`schema/pack.schema.json` via `z.toJSONSchema`). The Dart app re-checks only what it needs to avoid crashing; a damaged pack shows an error screen.

**Deterministic engine with integer-only shuffling.** mulberry32 plus Fisher–Yates using `next() % (i + 1)` (no floating point), so the Dart port produces exactly the same order. The slight modulo bias is irrelevant for shuffling a few hundred questions. This also lets a future share link carry a seed.

**Test vectors instead of a shared runtime.** The TypeScript engine is the reference and writes `packages/game-engine/test-vectors/*.json`; Flutter tests replay them. _Rejected:_ running JS in Flutter or compiling Dart to JS for the web; both add weight for little gain.

**Would You Rather as a host-tallied vote.** One phone, many people: the host taps once per raised hand, with undo, an optional group-size cap, reveal and a split. Skip swaps in a spare question without using up a round; when none are left it spends the round as skipped. Results highlight the most divisive and most unanimous questions (only with at least two votes, and never the same question twice).

**Session persisted on every action** (shared_preferences, JSON). A killed app offers Resume on Home. Saved sessions that reference questions no longer in the content are discarded rather than crashing.

**Reducer is pure and returns the identical object for no-ops**, so the controller skips needless writes and rebuilds.

**`SkipQuestion`, not `Skip`.** `flutter_test` exports a `Skip` class; the action was renamed to avoid the clash.

**Fonts bundled, not fetched.** Fredoka and Nunito (OFL) are bundled in the app (≈650 KB) so it works offline at parties and doesn't depend on Google at runtime. The website uses `next/font`, which self-hosts them at build time.

**Screen-awake behind an interface** (`ScreenAwake`) so widget tests run without the platform plugin.

**Big text multiplies the system text scale** (× 1.25) rather than replacing it, so it stacks with accessibility settings.

**Placeholder brand.** An original geometric mark (two overlapping answer circles and a spark) drawn in code; launcher icons generated from it. Replace with a designed logo before launch.

**Website says "Android app coming soon"** rather than linking to a store listing that doesn't exist, and lists unbuilt modes as "In development" without links. Question counts on the site are computed from the real pack.

**Dependency refresh, 2026-12-28.** Flutter 3.50 with the separate `material_ui` and `cupertino_ui` packages (`package:flutter/material.dart` is deprecated), Node 24 LTS, pnpm 12, Next.js 16.5, helmet 9. Held back on purpose:

- **TypeScript 7**: `@nestjs/cli` and `typescript-eslint` only support 6.0.
- **`@types/node` 26**: it follows the Node version we run (24).
- **Supabase CLI and its setup action**: an unpinned upgrade broke a deploy before; bump them on their own and watch the warmup deploy.

pnpm 12 refuses packages published less than a day ago (`minimumReleaseAge`). Pick the previous version rather than switching that off.
