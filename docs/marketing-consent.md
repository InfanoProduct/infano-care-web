# Parent marketing measurement

Measurement is enabled in production builds or when NEXT_PUBLIC_ENABLE_ANALYTICS=true at build time. See phase1-routes.csv for the 12 eligible page patterns. All other paths, including both dashboards, readers, quizzes, login, onboarding and course players, are excluded. The two Gigi routes in the list are storefronts. Keep any interactive reader on a separate excluded route. Signed-in users must have a parent or guardian role and no active daughter profile. Anonymous storefront visits are eligible after consent. This control cannot identify who is holding a shared device.

## Choices and destinations

| Browser choice | Destination |
| --- | --- |
| Missing, invalid, expired, unavailable or rejected | None |
| Analytics alone | Mixpanel Track API with an ephemeral ID |
| Advertising alone | Meta pixel image request |
| Both | Mixpanel Track API and the sandboxed GTM container. GTM owns Google Analytics and Meta routing in this mode. |

The host page sends coarse page classes and explicit actions. It does not load the Mixpanel SDK, replay sessions, inspect forms or send the top-level URL, contact data, quiz responses, cart contents or child IDs. Vendors can still receive network metadata. The Google container runs in a disposable frame without same-origin access. Tags that require first-party storage, the original URL or the parent DOM may not work. Do not remove isolation to restore those tags.

The local preference infano.optional.v1 records two purposes, version and timestamp. The 180-day lifetime is a product default. Revisit Cookie settings on an eligible page to change it. Rejection removes local duplicate markers. Withdrawal stops future events. It cannot recall earlier requests.

## Event contract

| Event | Meta mapping | Trigger |
| --- | --- | --- |
| page_view | PageView | Eligible route with permission |
| view_item | ViewContent | Product or program page |
| add_to_cart | AddToCart | Cart quantity increases through addItem |
| begin_checkout | InitiateCheckout | Opening checkout |
| generate_lead | Lead | Demo booking accepted by the API |
| sign_up | CompleteRegistration | Parent newsletter subscription succeeds |
| purchase | Purchase | Confirmed Razorpay shop, demo or course add-on callback |

Purchase uses the paid amount, currency and a SHA-256 reference derived from the gateway order ID. The GTM item is a generic order. Never infer payment from a success URL, mock callback, pending order or COD placement. No pre-consent replay. Browser-local duplicate suppression uses Web Locks where available and expiring markers. It cannot guarantee delivery or deduplication across devices, storage resets or third-party retries. Raw paid order totals remain in the commerce system.

## Release checks

1. Run node tests/marketing-events.test.mjs and node tests/phase1-privacy.test.mjs with a Node release supporting TypeScript stripping. Check type safety with node node_modules/typescript/bin/tsc --noEmit.
2. Use a staging container and synthetic data. In GTM Preview verify the GA4 and Meta mappings above, including one purchase per transaction_id. Disable automatic pageviews, duplicate Meta triggers, automatic advanced matching, form capture and session recording. Confirm the shared container does not also send Mixpanel events.
3. Inspect actual requests for each permission combination. Verify no raw location, query string, referrer, profile or product details. Test parent to child navigation, regional paths, browser back/forward, profile switching, rejection and withdrawal in a second tab.
4. Check direct success links, reloads, cancellation, unpaid orders and repeated callbacks. Compare accepted conversions against synthetic receipts. Save redacted evidence and have the marketing owner confirm attribution before publication.

