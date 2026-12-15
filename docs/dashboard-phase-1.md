# Family Dashboard Phase 1 Route and Data Contract

The Family Dashboard will keep `/dashboard` as its customer entry point. Parent Space will have dedicated routes under `/dashboard/parent`, and Her Space will retain its established URLs. Both spaces will share a persistent layout and use the current Infano APIs through typed feature services. The route names and API extensions below are the implementation baseline. Product decisions are listed with the features they affect.

## Routes and compatibility

Route examples use `:id` for a dynamic segment. The dashboard entry preserves existing role-specific views. For family accounts, route an active Parent profile to Parent Home and an active learner to Her Home. The current dashboard root can render the garden based on ownership or the presence of learners even when the active profile is Parent. Make the selected profile decide the destination. The picker remains the entry for choosing a profile. Use URL paths for durable navigation and query parameters for filters and preview selections.

### Parent Space

| Screen | Canonical path | Compatibility mapping |
| --- | --- | --- |
| Home | `/dashboard/parent` | Prototype `/family` and `/family/parent`. Map `?tab=home` here. |
| Progress | `/dashboard/parent/progress` | Map `/dashboard/parent?tab=report` here. |
| eBook progress | `/dashboard/parent/progress/ebook` | Use the selected learner and the library source. Keep the existing Her Space progress link working. |
| Course preview and preview lesson | `/dashboard/parent/preview` and `/dashboard/parent/preview/:lessonId` | Keep existing preview routes and the `chapter` query. Map the prototype `course-preview` path and current `?view=watch` links to preview and its published free lesson. Resolve the lesson ID from the curriculum. |
| Talks and Kitchen Table | `/dashboard/parent/talks` | New page. |
| Shop and gift | `/dashboard/parent/shop` and `/dashboard/parent/gift` | Map `?tab=shop` to the shop. Gift redemption has its own page. |
| Book tracking | `/dashboard/parent/track` and `/dashboard/parent/track/:orderId` | Map `?tab=track` to the physical-order list or its empty state. Detail resolves the requested order. |
| Orders and invoice | `/dashboard/parent/orders` and `/dashboard/parent/orders/:orderId/invoice` | Map `?tab=orders` and `/dashboard/orders` to the list. Map `?tab=invoice&order=:orderId` and `/dashboard/orders/:orderId` to the invoice. An invoice link without an ID opens the orders list. Recover the existing `?tab=invoice<id>` format only when the suffix resolves to an order the account owns. |
| Settings | `/dashboard/parent/settings` | Map `?tab=settings` here. Port the existing `/dashboard/settings` account and profile actions before redirecting that page. |
| Help and support | `/dashboard/parent/help` | Map `?tab=help` here. Preserve `/dashboard/help` as an entry for existing support flows. |
| Expert sessions | `/dashboard/parent/sessions` | Map `?tab=sessions` here. Preserve existing expert session and consultation destinations. |

### Her Space and shared destinations

| Screen | Canonical path | Compatibility mapping |
| --- | --- | --- |
| Home and garden | `/dashboard` | Prototype `/family/her`. The current dashboard entry continues dispatching by role and profile. |
| Journey and learning | `/dashboard/journey` | Keep `/dashboard/courses` and its chapter, lesson, lesson-step, check-in and course-badge paths. |
| Library and reader | `/dashboard/reading-space`, `/dashboard/reading-space/:bookSlug/chapters` | Add the chapter shelf under the book slug. Keep `/dashboard/reading-space/:bookSlug` as the reader and keep its `/progress` link. |
| Badge shelf and detail | `/dashboard/badges`, `/dashboard/badges/detail/:badgeId` | Map `?tab=detail&badge=:badgeId` to detail. Preserve `?tab=ebook` as an eBook filter on the shelf. |
| Garden shop and petals | `/dashboard/badges/shop`, `/dashboard/badges/how-petals-work` | Map `?tab=shop` and `?tab=how` to these pages. |
| Diary, period form and calendar | `/dashboard/diary`, `/dashboard/diary/month` | Period logging opens from the diary. Keep `/dashboard/calendar` available for its existing signed-in workflow while the diary calendar is introduced. |
| Journal, writing and Worry Jar | `/dashboard/journal`, `/dashboard/journal/write`, `/dashboard/journal/worry-jar` | Map `?tab=worry` to Worry Jar. The writing page gets a direct URL. |
| Meet Gigi and profile picker | `/dashboard/meet-gigi`, `/dashboard/picker` | Keep current URLs and `/onboarding` and `/login` entry points. |
| Terms, privacy and refunds | `/legal#terms`, `/legal#privacy`, `/legal#refund` | Use the existing legal page anchors. |

The `/family` paths describe the supplied prototype. The production path migration starts with the deployed `/dashboard` links. Translate compatibility URLs before rendering the destination, preserve recognized parameters such as `chapter`, and use the canonical URL in new navigation. Use a scoped dashboard 404 for unknown new paths and explicit detail IDs that do not resolve. Keep a valid parent deep link pending through PIN entry, including its order or lesson ID.

Preserve entry points for enrolled programs, program sessions, resources, expert sessions and consultations, payments, profile, peer training, and My Chats. Keep their existing access checks and URL parameters during the shell migration. My Chats currently links to `/dashboard/chat/:sessionId`, which has no matching route in this workspace. Resolve the intended session destination before moving that link into the new navigation.

## Ownership and access contract

- **Session and learner selection.** Use the authenticated account and its eligible profiles as the authority for scope. Keep one selected learner identifier shared by the picker and both spaces. Pass it explicitly to learner APIs and key query caches by account, space, learner and resource. On a switch, cancel obsolete fetches and accept returned data only for the active context. An expired selection opens the picker when multiple eligible learners remain. A verified single-learner account can select its sole eligible profile. An account with zero learners gets onboarding or the existing role-specific destination.
- **Parent Space access.** Extend `POST /api/onboarding/verify-pin` to establish a server-validated grant bound to the authenticated account and session. Apply it to parent order, checkout, settings, progress and report operations, including routes outside the `/api/parent` prefix that expose the same data. Resume the original internal destination after verification. Revoke authorization when the session ends or the PIN changes. Enforce the existing `always` and `every_24h` settings under the selected grant policy. Return a distinct parent-unlock-required response so the UI can distinguish an expired account session from a locked Parent Space.
- **Learner privacy.** Authorize private data against a server-validated learner context and restrict it to the selected learner. Keep diary, period records, journal entries, reflections and Worry Jar actions out of parent payloads. Expose explicitly shared badges and approved progress fields through a separate parent projection. The existing Growth Report includes diary-derived mood counts and broad metrics. Use an allowlist for the new parent view and keep mood breakdowns out pending a product privacy decision. The Worry Jar release sends an action identifier and zero text.
- **UI data states.** Represent loading, empty, forbidden, offline and retryable failures explicitly. Keep the eight prototype scenarios in isolated fixtures. Use stable account, learner, product, order, lesson and badge identifiers at integration boundaries. Keep learnable content and translations separate from transactional data.

## API and schema contracts

Use domain endpoints and typed view models in the web app. Each query returns the data required by its page. If home performance requires an aggregate later, give it a space-specific schema derived from the same services.

| Feature | Current integration | Implementation contract |
| --- | --- | --- |
| Shell and learner | `GET /api/onboarding/learners`, `POST /api/onboarding/verify-pin` | Reuse learner summaries and extend verification as above. Distinguish an empty profile list from an unauthorized learner ID. |
| Her Home and Journey | `GET /api/rewards/state?childId=…`, `GET /api/course/learner/:learnerId/state`, `GET /api/ebooks/library?learnerId=…` | Project learner name, stage, avatar, enabled offerings, progress, next eligible lesson or chapter, garden and earned rewards. Use server-returned IDs for destinations. Fetch by selected learner. |
| Parent Home and Progress | `GET /api/parent/learners/:learnerId/growth-report`, `GET /api/course/parent/overview/:learnerId`, `GET /api/parent/orders-summary` | Build the parent view from approved progress, shared badges, open wishes and relevant physical orders. The existing rewards report can supply the projection after access enforcement and field review. Her Space gets product availability without prices. |
| Course preview and reader | `/api/course/curriculum`, `/api/course/lessons/:lessonId`, `/api/ebooks/:bookSlug/state` | Resolve current offering and lesson IDs from the published content and use the approved free sample. Reuse existing player, reader, and access checks. |
| Rewards, wishes, avatar and garden | `/api/rewards/state`, `/events`, `/shop/purchase`, `/wishes`, `/badges/:badgeId/share`, `/avatar` under the rewards prefix | Reuse current wallet, inventory, wish status and avatar models. Use stable event IDs and atomic spending. For printed books, add learner and chapter scoped reads and an idempotent checked/unchecked write. Keep current chapter state distinct from the record that grants petals. Confirm the untick policy before enabling rewards for this action. |
| Diary and calendar | `/api/tracker/log`, `/logs`, `/period-range` under the tracker prefix | Current handlers use the account identity. Reuse tracker validation and behavior through learner-private storage and APIs where the existing model cannot express learner ownership. Use `YYYY-MM-DD` local dates and an explicit date range for reads. Diary and period writes must return saved values and refresh the affected month. |
| Journal and Worry Jar | Account-scoped `/api/journal/entries` and the `LearnerJournalEntry` model | Verify whether the learner model can represent private free-writing and stickers. Extend it or the appropriate journal model only for missing fields. Add learner-scoped journal reads and saves. Record Worry Jar releases with a retry-safe event ID so the server can derive the count. |
| Talks and Kitchen Table | New parent-scoped state under `/api/parent/learners/:learnerId` | Persist completion by learner and stable activity ID. Return the resulting state on write and load it from either parent entry point. |
| Catalog and checkout | `/api/rewards/family-catalog`, `/api/shop/products`, `/api/shop/orders`, `/api/shop/orders/verify` and shop webhooks | The family catalog currently estimates credit from list prices. Create a server quote with a learner, eligible items, prior-payment credit, currency, totals in minor units, and an expiry. Revalidate on order creation. Derive fulfillment from verified provider state and make repeated callbacks result in one entitlement grant. Preserve existing payment provider, shipping, and currency flows. |
| Tracking, invoices, refunds and help | `/api/parent/orders-summary`, `/api/parent/orders/:orderId/refund`, `/api/parent/orders/:orderId/report`, `/api/support/my/tickets` | Resolve by the requested order ID, check ownership, and derive physical shipment state from the relevant order. Return order-specific invoice data from the existing order service, adding a scoped detail read if the summary lacks fields. Preserve existing refund requests and support ticket flows. |
| Gift and settings | `/api/rewards/gift-codes/redeem`, `/api/parent/settings`, `/api/parent/learners/:learnerId` | Reuse gift-code redemption for the initial integration. If phone OTP is approved, specify a gift-bound challenge and redemption lifecycle as its own extension. Reuse existing settings and profile APIs for fields already supported. |

Before introducing a migration, reconcile against the current Prisma rewards migration and verify the deployment baseline. Use additive changes for learner ownership, printed progress, conversation completion and purchase attribution where the existing schema lacks the needed fields. Backfill known mappings with stable identifiers. Leave ambiguous account-level history eligible for an explicit assignment policy. Existing browser diary and journal entries require consent and an ownership check before any import. Keep raw private content out of shared caches and logs.

## Decisions before implementation of affected features

| Decision | Proposed default | Needed for |
| --- | --- | --- |
| Historical purchases on multi-learner accounts | Keep confirmed learner mappings. Ask the parent to assign purchases with ambiguous ownership. Apply the same assignment to related learning history only when provenance is known. | Entitlement backfill and upgrade credits |
| Parent analytics from private activity | Keep mood counts and private activity detail out of Parent Space. Show course and reading progress and explicitly shared badges. | Parent report payload |
| Private data on a shared device | Confirm how learner-private access is established, including whether switching from Parent Space requires learner verification before displaying diary or journal content. | Private routes and privacy wording |
| PIN timing and scope | Use the existing `always` and `every_24h` preferences. Define the exact revocation and re-entry behavior with the session changes. | Shell and parent API rollout |
| Gift verification | Start with existing gift codes. Introduce phone OTP if the release requires the prototype flow. | Gift page and API |
| Pricing, refunds and invoices | Use the current backend policy until Finance approves upgrade eligibility, refund terms, and invoice wording and tax treatment. | Quote and invoice release |
| Unticking a printed chapter | Reflect the current checkbox independently from the first completion award. Confirm whether rules should ever reverse awarded petals. | Printed-book progress |

## Phase 2 acceptance checks

1. The profile picker, both homes and existing role-based destinations work across refresh, direct links and back/forward navigation. Legacy URLs resolve to their intended routes.
2. A parent deep link resumes at the exact destination after a successful unlock. An unknown invoice ID never opens a different invoice. Parent APIs enforce the same access policy as the UI.
3. Switching between two learners during a fetch renders only the new learner's data. A parent response contains approved progress fields, and learner-private requests stay within their allowed scope.
4. The first live home in each space renders empty and error states from real API results. Desktop and mobile fixtures cover `none`, `ebook`, `book`, `course`, `set`, `ecourse`, `full`, and `bubble`.

## Source files

- [Current dashboard routes](../src/app/(marketing)/dashboard/) and [shell navigation](../src/lib/nav.ts)
- [Current family provider](../src/providers/family-context.tsx), [rewards client](../src/services/rewards.service.ts), and [parent client](../src/services/parent-space.service.ts)
- [API route mounts](../../infano-care-api/src/app.ts), [rewards service](../../infano-care-api/src/modules/rewards/rewards.service.ts), and [Prisma schema](../../infano-care-api/prisma/schema.prisma)
- Reference project at `C:\Users\umesh\Desktop\New Dashboard\infano-family`, especially `family/routes.ts`, `docs/family-api.openapi.yaml`, and `docs/rewards/MAPPING.md`
