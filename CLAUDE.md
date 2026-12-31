# Pet Care Frontend

Social app where pet owners share tips and stories, follow each other, comment, vote, and pay to unlock premium posts. This repo is only the UI; the REST API is a separate backend project.

## Tech stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript 5 (strict)
- Styling: Tailwind CSS 3 with shadcn/ui (Radix); icons from `lucide-react` and `react-icons`
- Data: TanStack Query 5, axios, Next.js server actions
- Forms: react-hook-form with Zod; rich text with `react-quill-new` (Quill 2)
- Auth: JWT access and refresh tokens in cookies, read with `jwt-decode`
- Integrations: Stripe (premium posts); images are uploaded through the backend, which stores them on imgbb
- Package manager: npm; Node 22 in CI and on Vercel (`engines` in `package.json` overrides the Vercel project setting)

## Commands

| Task | Command |
| --- | --- |
| Install | `npm ci` |
| Dev server | `npm run dev` |
| Build | `npm run build` (needs a reachable API: prerendering `/` fetches it) |
| Serve the build | `npm start` |
| Type-check | `npx tsc --noEmit` (needs `next-env.d.ts`, created by `npm run dev` or `npm run build`) |
| Lint | `npm run lint` (config in `eslint.config.mjs`; `npm run build` does not lint) |
| Format | not configured |
| Unit tests | `npm test` (Vitest); one file: `npm test -- tests/unit/proxy.test.ts` |
| E2E tests | `npm run test:e2e` (Playwright; first run `npx playwright install chromium`). Rebuilds `.next/` against a mock API, so stop `npm run dev` first and rebuild before `npm start` |

## Project structure

```
src/
  app/                    # routes; provider.tsx wires Query, Auth and Stripe
  components/
    form/                 # forms and the post editor
    page/<feature>/       # feature components: home, explore, profile
    shared/               # used across pages: navigation, Posts, SinglePost
    ui/                   # shadcn/ui primitives
  hooks/<domain>.hooks.ts # TanStack Query hooks: auth, post, user
  services/<domain>Service/index.ts  # "use server" actions that call the API
  lib/apiUrl.ts           # API_URL, the only place that reads the backend address
  lib/apiResult.ts        # toFailure (services) and unwrap (hooks) carry error messages
  lib/password.ts         # Zod rules for new and current passwords
  lib/endedSession.ts     # throwOrLogin, for failed requests in server components
  lib/axiosInstance.ts    # axiosPublic, axiosSecure (adds token, retries on 401)
  provider/AuthProvider.tsx  # AuthContext: user, setUser
  proxy.ts                # (Next.js middleware) sends logged-out users to /login; covers the routes in its matcher
```

Interactive data flow: client component → hook in `src/hooks` → server action in `src/services` → backend. Server components call services directly.

To add a feature:

1. Add the API call and payload type to `src/services/<domain>Service/index.ts`.
2. Wrap it in a `useQuery` or `useMutation` hook in `src/hooks/<domain>.hooks.ts`.
3. Build the UI in `src/components/page/<feature>/` and render it from `src/app/<route>/page.tsx`.
4. If the route needs login, add it to the `matcher` in `src/proxy.ts`.

## Conventions

- Import with the `@/` alias (`src/`). Components are PascalCase files; hooks are `useXxx`; types usually start with `T` (`TPost`).
- `src/lib/axiosInstance.ts` uses `cookies()` from `next/headers`, so it is server-only. Never import it in a `"use client"` file; go through a service.
- Set token cookies only with `authCookieOptions()` from `src/lib/authCookies.ts` (`httpOnly`, and `secure` in production).
- A password change ends all other sessions, before their tokens expire. `src/proxy.ts` only sees the expiry, so server components pass errors of `axiosSecure` to `throwOrLogin`, which redirects a 401 through `/session-ended` (deletes the cookies) to `/login`.
- Use `axiosSecure` for authenticated calls. Use `fetch` in services only when Next caching (`next: { tags }` or `revalidate`) is needed; it does not add the token, so set the `Authorization` header yourself.
- Two caches need refreshing after a write:
  - Next cache: `updateTag` in the service (tags `my-posts`, `user-posts`).
  - TanStack Query: `invalidateQueries` in the hook (keys `get_all_posts`, `get_my_profile`).
- Next.js hides the message of an error thrown by a server action in production. So services called from hooks return `toFailure(error)`, and hooks call `unwrap(await service())`, which throws the server's message. Services used only by server components, and the payment ones, still throw.
- Hooks report results with `toast` from `@/hooks/use-toast` in `onSuccess` and `onError`.
- The feed is an infinite query (`useGetAllPosts`): pages of 10, each starting after the last post of the page before.
- Images: pass `File`s to the hook, which uploads them with `uploadImages` (JPEG, PNG, GIF or WebP, at most 4 MB each because of Vercel's request limit). Signup sends the picture to `signupUser`, because uploads need a login.
- Use `EditorDialog` for every dialog with a text editor; it refuses blank text and stays open until the text is saved.
- A post's `user` is `null` when its author deleted their account; show "Anonymous".
- API responses wrap the payload in `data`, so query results are read as `userData?.data`.
- Forms define a Zod `FormSchema` and use `zodResolver` with the `Form` components from `@/components/ui/form`.
- Premium posts: the server sends a preview and `isLocked` until the user has paid. `PremiumUnlock` starts the payment, charges the card with Stripe, then asks the server to confirm it.
- Load the editor with `dynamic(() => import("react-quill-new"), { ssr: false })`, and pass its HTML through `toSavedHtml` (`src/lib/text.ts`) before saving it. Keep `react-quill-new` at 3.7.0 and `quill` at 2.0.2 (`overrides`): Quill 2.0.3 has an XSS advisory.
- `cookies()` and page `params` are promises: `await` them.
- Use the theme colors in `tailwind.config.ts` (`primary`, `secondary`, `accent`, `background`, `paragraph`) and merge classes with `cn()` from `@/lib/utils`.
- Remote image hosts must be listed in `next.config.mjs`.

## Testing

All tests go in a top-level `tests/` folder that mirrors `src/`; never put test files or `__tests__` folders beside source files.

```
src/services/postService/index.ts
tests/unit/services/postService/index.test.ts   # one unit, dependencies mocked
tests/e2e/post.e2e.test.ts                      # full user flow in a browser
tests/helpers/                                  # shared setup; mockApi.mjs is the fake backend
```

- **Unit:** logic and edge cases of one unit; no network.
- **E2E:** organized by user flow. Runs against `tests/helpers/mockApi.mjs`; add the endpoints a new flow needs there. Import `test` from `tests/helpers/e2e.ts`, which blocks outside requests such as Stripe.
- A new feature needs unit tests for its logic and an e2e test for its main flow. A bug fix needs a test that fails without the fix.

CI (`.github/workflows/ci.yml`) runs lint, type-check, unit tests, build and e2e tests on every pull request, with the mock API as the backend.

## Environment variables

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_VITE_BASEAPI` | Backend base URL for all API calls; fixed at build time |
| `NEXT_PUBLIC_VITE_PAYMENT_PK` | Stripe publishable key |

- If `NEXT_PUBLIC_VITE_BASEAPI` is unset, `src/lib/apiUrl.ts` falls back to the deployed (live) backend. To use a local backend, set it in `.env.local`.
- `NEXT_PUBLIC_` values are sent to the browser, so never put a secret in one.

## Guardrails

- Never read out, log or commit secrets. Keep local values in `.env.local`; it and `.env` are ignored by git. Never force-add either (old commits still contain `.env`).
- Never log access or refresh tokens.
- Never edit `.next/`, `next-env.d.ts` or `package-lock.json` by hand.
- Ask before adding or upgrading dependencies, or changing auth (`src/proxy.ts`, `src/services/authService`, `src/lib/axiosInstance.ts`), payment (`src/components/shared/PremiumUnlock.tsx`, `usePaymentPost`, `src/app/provider.tsx`) or deployment code.
- Ask before destructive actions: deleting data or files, force-pushing, rewriting history.
- Running the app locally sends writes to the live backend by default. Never run scripts or tests against it.
- Never commit or push without the user's explicit permission; permission covers only that commit or push, not later ones.
- Never merge branches or pull requests; leave merging to the user.
- Keep changes to the task; no unrelated refactors.
- Validate form input with Zod. Post and comment HTML is rendered unsanitized through `html-react-parser`; do not add new places that render user HTML without sanitizing it.
- Before calling work done, run `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build` and `npm run test:e2e`, and report failures honestly.
