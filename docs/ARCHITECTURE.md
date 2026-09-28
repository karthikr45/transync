# Frontend architecture

## Responsibilities

| Layer          | Location                                      | Responsibility                                                        |
| -------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| Routes         | `app/`                                        | Server route composition, layouts and boundaries                      |
| Presentation   | Feature `.tsx` and `components/`              | Render state and bind events using approved controls                  |
| Controllers    | Feature `hooks.ts` / `hooks/`                 | Request lifecycle, cancellation, form state and orchestration         |
| Domain         | Feature `contracts.ts`, `model.ts`, `domain/` | Schemas, inferred DTOs, validation and pure transformations           |
| Services       | Feature `api.ts` / `api/`                     | Endpoint paths and validation of consumed responses                   |
| HTTP transport | `lib/http/`                                   | Unknown JSON, envelopes, bounded requests, refresh coordination       |
| Session        | `lib/auth.ts`, `lib/session/`                 | Public session operations, browser storage adapter and transport port |

Dependencies flow from routes through presentation and controllers to services/domain. Domain code cannot depend on React, browser globals or outer layers. UI-only table columns and labels belong in presentation models. There are no global API or DTO facades.

## Service and contract ownership

Identity owns registration, login and profiles. Reports owns patient therapy/report contracts. Sharing and metadata each own the contracts used by both sides of their interaction. Admin organization, patient and dashboard services and provider dashboard, worklist and report services remain separate. Device workflow contracts are separate from the legacy read-only device directory contract.

Response types are inferred from Zod schemas. `apiFetch` returns `unknown`; services use `request(schema, path, options)` or explicit validated decoding before returning data. Unknown JSON must not be asserted as a DTO. Metadata mutations intentionally ignore response fields and use transport success plus a subsequent read; atomic version checking remains a backend requirement.

The admin patient API has no documented fixed response shape. Its explicit recursive JSON schema preserves returned fields; rendering still uses the existing normalization. This is not equivalent to a verified patient DTO. Metadata preserves unknown settings so editing one section cannot discard unrelated server settings. Profile reads use a credential-free schema, distinct from authentication responses.

Device directories have area-specific schemas with required identifiers/statuses and valid action sets. The shared table uses a sparse `DirectoryRow` presentation model, never as network validation. Domain mutation commands accept only the record ID they need. Endpoints and transitions are unchanged by this architecture refactor.

## Sessions and transport

`createHttpClient` accepts a base URL, `SessionPort` and expiry callback. It has no dependency on browser storage, account profiles or Next navigation. `lib/http/client.ts` composes the browser implementation. This permits isolated transport tests and a future session migration without spreading storage details into services.

Requests have a 30-second bound including body consumption and support cancellation. Concurrent 401 responses share refresh work and retry only once. Stale refresh/profile responses cannot restore logout or replace newer credentials. HTTP status remains authoritative; response envelopes do not consume ordinary domain status fields. Authenticated requests disable caching and redirects.

The browser adapter still persists bearer credentials in localStorage to preserve the current backend protocol. This remains a release limitation, not an HttpOnly security solution. UI route guards only control presentation. Backend authorization and tenant isolation are mandatory.

## Reuse and lifecycle

`usePatientProfile` handles cached profile display, guarded refresh and cancellation for dashboard, reports and profile. `useDevicePatients` owns the common provider/monitor directory and ignores aborted/stale results. Registration rules and DTO construction, and report range selection, are pure functions. Prefer a focused shared operation over another broad global facade.

`UI-STANDARDS.json` owns the approved controls and components. Patient modals use one native `Dialog` with focus containment, background isolation, Escape handling, pending-state dismissal protection and trigger-focus restoration. New reusable patterns must register their accessibility and state behavior.

## Enforcement and testing

`npm run lint` runs UI and architecture checks before ESLint. The architecture checker resolves alias/relative imports, barrels and dynamic imports; it rejects presentation access to services, domain dependencies on outer layers, storage outside the adapter and runtime cycles. Controllers are explicit service boundaries. The checker has regression fixtures for bypass attempts. Static checks still require code review and do not prove absence of every possible coupling.

`npm run check` runs type checking, lint, domain/service/transport/session tests, UI and architecture checker tests, formatting and production build. CI uses Node 22 from `.nvmrc`, runs the same gate, audits production dependencies and runs Playwright. Browser fixtures exercise frontend behavior, not the real backend. Live contract verification, browser accessibility checks and security testing remain separate release activities.

Sample-only routes remain unavailable. Do not enable their reference implementations without real services. ESLint 9 remains a compatibility pin for the current Next parser; reassess during dependency upgrades.
