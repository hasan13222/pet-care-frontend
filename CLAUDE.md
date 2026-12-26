# Pet Care Frontend

Social app where pet owners share tips and stories, follow each other, comment, vote, and pay to unlock premium posts. This repo is only the UI; the REST API is a separate backend project.

## Tech stack

- Next.js 14.2 (App Router), React 18, TypeScript 5 (strict)
- Styling: Tailwind CSS 3 with shadcn/ui (Radix); icons from `lucide-react` and `react-icons`
- Data: TanStack Query 5, axios, Next.js server actions
- Forms: react-hook-form with Zod; rich text with `react-quill`
- Auth: JWT access and refresh tokens in cookies, read with `jwt-decode`
- Integrations: Stripe (premium posts), imgbb (image hosting)
- Package manager: npm; CI uses Node 22 (no version is pinned in the repo)

## Commands

| Task | Command |
| --- | --- |
| Install | `npm ci` |
| Dev server | `npm run dev` |
| Build | `npm run build` (needs a reachable API: prerendering `/` fetches it) |
| Serve the build | `npm start` |
| Type-check | `npx tsc --noEmit` (needs `next-env.d.ts`, created by `npm run dev` or `npm run build`) |
| Lint | `npm run lint` is **broken**: it stops at a setup prompt, because Next 14 does not read `eslint.config.js` and that file imports packages that are not installed |
| Format | not configured |
| Tests | not configured |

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
  lib/axiosInstance.ts    # axiosPublic, axiosSecure (adds token, retries on 401)
  provider/AuthProvider.tsx  # AuthContext: user, setUser
  middleware.ts           # sends logged-out users to /login; covers only / and /profile/*
```

Interactive data flow: client component → hook in `src/hooks` → server action in `src/services` → backend. Server components call services directly.

To add a feature:

1. Add the API call and payload type to `src/services/<domain>Service/index.ts`.
2. Wrap it in a `useQuery` or `useMutation` hook in `src/hooks/<domain>.hooks.ts`.
3. Build the UI in `src/components/page/<feature>/` and render it from `src/app/<route>/page.tsx`.
4. If the route needs login, add it to the `matcher` in `src/middleware.ts`.

## Conventions

- Import with the `@/` alias (`src/`). Components are PascalCase files; hooks are `useXxx`; types usually start with `T` (`TPost`).
- `src/lib/axiosInstance.ts` uses `cookies()` from `next/headers`, so it is server-only. Never import it in a `"use client"` file; go through a service.
- Use `axiosSecure` for authenticated calls. Use `fetch` in services only when Next caching (`next: { tags }` or `revalidate`) is needed; it does not add the token, so set the `Authorization` header yourself.
- Two caches need refreshing after a write:
  - Next cache: `revalidateTag` in the service (tags `my-posts`, `user-posts`).
  - TanStack Query: `invalidateQueries` in the hook (keys `get_all_posts`, `get_my_profile`).
- Services catch and rethrow with `throw new Error(error)`; hooks report results with `toast` from `@/hooks/use-toast` in `onSuccess` and `onError`.
- API responses wrap the payload in `data`, so query results are read as `userData?.data`.
- Forms define a Zod `FormSchema` and use `zodResolver` with the `Form` components from `@/components/ui/form`.
- Load `react-quill` with `dynamic(() => import("react-quill"), { ssr: false })`.
- Use the theme colors in `tailwind.config.ts` (`primary`, `secondary`, `accent`, `background`, `paragraph`) and merge classes with `cn()` from `@/lib/utils`.
- Remote image hosts must be listed in `next.config.mjs`.

## Testing

No test framework is installed yet. When one is added, all tests go in a top-level `tests/` folder that mirrors `src/`; never put test files or `__tests__` folders beside source files.

```
src/services/postService/index.ts
tests/unit/services/postService/index.test.ts   # one unit, dependencies mocked
tests/e2e/post.e2e.test.ts                      # full user flow in a browser
tests/helpers/                                  # shared fixtures and setup
```

- **Unit:** logic and edge cases of one unit; no network.
- **E2E:** organized by user flow. Run against a test backend and database; stub Stripe, imgbb and email.
- A new feature needs unit tests for its logic and an e2e test for its main flow. A bug fix needs a test that fails without the fix.

CI (`.github/workflows/ci.yml`) runs lint, type-check and build on every pull request, with a stub in place of the API.

## Environment variables

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_VITE_BASEAPI` | Backend base URL for `fetch` calls |
| `NEXT_PUBLIC_VITE_PAYMENT_PK` | Stripe publishable key |

- `src/lib/axiosInstance.ts` ignores `NEXT_PUBLIC_VITE_BASEAPI` and hard-codes the deployed backend. To use a local backend, change both, or some requests will still reach the live one.
- `NEXT_PUBLIC_` values are sent to the browser, so never put a secret in one.

## Guardrails

- Never read out, log or commit secrets. `.env` is currently tracked by git: do not add values to it; use `.env.local`, which is ignored.
- Never log access or refresh tokens.
- Never edit `.next/`, `next-env.d.ts` or `package-lock.json` by hand.
- Ask before adding or upgrading dependencies, or changing auth (`src/middleware.ts`, `src/services/authService`, `src/lib/axiosInstance.ts`), payment (`src/components/shared/SinglePost.tsx`, `src/app/provider.tsx`) or deployment code.
- Ask before destructive actions: deleting data or files, force-pushing, rewriting history.
- Running the app locally sends writes to the live backend by default. Never run scripts or tests against it.
- Never commit or push without the user's explicit permission; permission covers only that commit or push, not later ones.
- Never merge branches or pull requests; leave merging to the user.
- Keep changes to the task; no unrelated refactors.
- Validate form input with Zod. Post and comment HTML is rendered unsanitized through `html-react-parser`; do not add new places that render user HTML without sanitizing it.
- Before calling work done, run `npx tsc --noEmit` and `npm run build`, and report failures honestly.
