# Clayox Frontend

The Clayox ERP web app: Next.js, TypeScript, Tailwind. It needs the API from `clayox_backend`.
Design: `docs/ARCHITECTURE.md` in the backend repo, mainly sections 2.2, 8, 13 and 16.

## Start

Needs Node.js 22+ and the backend running on http://localhost:5050.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000 and sign in as the Super Admin made with `flask create-super-admin`.
Password links from the API point to its `FRONTEND_URL`, which must be this address.

## Check

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## When the API changes

```bash
npm run api:update
npm run typecheck
```

This copies `../clayox_backend/docs/openapi.json` to `contracts/` and makes the types in
`src/types/api.d.ts` again. Whatever no longer fits shows up as a type error.

## Folders

| Folder | What is in it |
|---|---|
| `src/app` | Routes only. `(public)` is for sign-in pages, `(app)` needs sign-in. |
| `src/modules/<name>` | One part of the ERP: `api.ts`, `hooks.ts`, `schemas.ts`, `components/` |
| `src/components` | Shared: form fields, table, dialogs, pickers, toasts, app shell |
| `src/services` | Session, API client, errors |
| `src/contexts` | Who is signed in, and which company is selected |
| `src/lib` | Access rules for menus, form error mapping, field checks |

## Documents, approvals and buying

- `modules/documents` has the frame around every document (`DocumentPage`): approval, files,
  revisions, history. A type with its own page, such as `modules/requisitions`, adds its details,
  items and actions, and is named in `documentHref`.
- Buttons come only from `available_actions`. Actions send the `row_version`, and approvals the
  revision, that was on screen when the dialog opened.
- Money and quantities are text everywhere. `scripts/api-types.mjs` makes them `string`, because
  the contract calls them `number`. `lib/decimal.ts` is only for estimates while typing.
- Creating a requisition or an order sends one `Idempotency-Key` per form, also on a retry.
- Full bank details are loaded only on request (every look is audited) and never enter the cache.

## Rules

- **No business rules here.** Hiding a button is only for convenience; the API decides. Zod
  checks are only quick feedback.
- **Tokens.** The access token is in memory only. The refresh token is an HttpOnly cookie that
  JavaScript cannot read. It works once, so only `src/services/session.ts` may use it, under a
  lock shared by all tabs.
- **Company.** Every call says its company with `inCompany(companyId)`, and every cache key
  contains it. Use `useCompanyQuery` and `useCompanyMutation`.
- **Editing a record.** Wrap the form in `EditingVersion` and give `Form` an `onReload`. It sends
  the `row_version` that was opened, so another person's change is never overwritten silently.
- **Errors.** Everything throws `ApiError`. `Form` puts field errors next to their fields.

## Production

- Uploads may be 25 MB (`proxyClientMaxBodySize` in `next.config.ts`). Keep it above the backend's
  `MAX_UPLOAD_MB`, or larger files hang instead of being refused.
- `API_URL` is read when you run `npm run build`, not when the app starts.
- Use HTTPS. Browsers offer the lock between tabs only on HTTPS and localhost.
- Put a reverse proxy in front that **sets** `X-Forwarded-For` to the visitor's address and does
  not keep a value sent by the visitor. Next.js forwards that header but does not add it. Then set
  `TRUSTED_PROXIES=1` in the backend. Without this, all web users share one address, and so one
  rate limit.
