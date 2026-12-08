# AGENTS.md

Instructions for agents working in this repository. Facts below come from the files listed in Configuration references.

## Project facts

- Package manager is npm. The committed lockfile is `package-lock.json` (`lockfileVersion` 3). There is no `pnpm-lock.yaml`, `yarn.lock`, `bun.lock`, or `bun.lockb`. Do not switch package managers or add another lockfile.
- This is a private, client-only Vite app (`package.json` name `book-stack-3d`). Stack: TypeScript, React 19, Vite, Three.js through `@react-three/fiber` and `@react-three/drei`. Oxlint is the linter (`.oxlintrc.json`). Tests use Node's built-in test runner (`tests/`). There is no ESLint, Prettier, server, database, or authentication.
- Scripts in `package.json`: `dev` (`vite`), `build` (`tsc -b && vite build`), `lint` (`oxlint`), `test` (`node --experimental-strip-types --test` on `tests/storage.test.ts` and `tests/stackLayout.test.ts`), `preview` (`vite preview`). There is no `start` or `typecheck` script.
- Entry is `index.html`, which loads `/src/main.tsx`. `tsconfig.json` references `tsconfig.app.json` (`include`: `src`) and `tsconfig.node.json` (`include`: `vite.config.ts`). Neither tsconfig nor `vite.config.ts` defines path aliases. Imports under `src/` are relative. Do not add an alias such as `@/` unless the task asks for one.
- Layout:
  - `src/App.tsx` — form, list, totals, and save wiring
  - `src/main.tsx`, `src/index.css`, `src/types.ts`, `src/r3f.d.ts`
  - `src/components/` — `BookForm.tsx`, `StatsBar.tsx`, `Scene.tsx`, `BookMesh.tsx`
  - `src/lib/` — `storage.ts`, `thickness.ts`, `stackLayout.ts`, `colorFromTitle.ts`
  - `src/data/seedBooks.ts` — first-visit sample books
  - `src/assets/` — `hero.png`, `react.svg`, `vite.svg` (present; not referenced by `src/` or `index.html`)
  - `public/` — `favicon.svg` (linked from `index.html`), `icons.svg` (present; not referenced)
  - `dist/` is build output and is gitignored. Do not hand-edit it.
- Books are stored only in the browser `localStorage` key `book-stack-3d:v1` (`src/lib/storage.ts`). The value is a JSON array of `Book` objects: `id`, `title`, `pageCount`, `color`, `createdAt` (`src/types.ts`). A missing key loads `seedBooks` and may then be saved. A saved empty array means the pile was reset and must stay empty. `isBook` accepts a non-empty id, a title whose trimmed length is 1 to 80, an integer page count from 1 to 20000, a `#rrggbb` color, and a parseable `createdAt`. Invalid entries and duplicate ids are dropped, and kept titles are trimmed. JSON that is not an array, or that cannot be parsed, is corrupt: `loadBooks` returns `status: 'corrupt'` and the raw string, and the app must not overwrite that key with the seed pile. `saveBooks` returns false on write failure (private mode or quota); the UI must show that failure. Keep this key and shape unless the task explicitly changes persistence.
- New books are created only after `BookForm` checks: trimmed non-empty title (`maxLength` 80) and an integer page count from 1 to 20000. `loadBooks` and import then accept only values that pass `isBook`. Export and import use the same JSON array.
- The app reads no environment variables. There is no `.env` and no `.env.example` in the tree. `.gitignore` ignores `.env` and `.env.*` while allowing `.env.example`. Do not add a login screen, a backend, a database, API keys, or a server-only secret. Do not invent `VITE_` variables. The UI copy is Japanese (`index.html` `lang="ja"`).

## Safety and security

- Do not, without an explicit request, delete or overwrite user data, run destructive database operations or migrations, or run `git reset`, `git clean`, force-push, rewrite published history, `git commit --amend`, or discard uncommitted work. This app has no database or migration tooling; do not add one in order to "reset" books. Resetting the pile is an in-app action that writes `[]` to `localStorage` after a confirm dialog.
- Do not change the user environment, global tools, deploy configuration, or secrets. This repo has no deploy config and no secrets files.
- Add, remove, or update dependencies only when the request cannot be done without that change. If it is unclear whether a dependency change is required, ask first. Install from the committed `package-lock.json` with npm (see Verification). Do not switch package managers or refresh the lockfile as a side effect.
- Do not commit, print, or paste secrets. Do not read or edit a real `.env`. Examples, if a task ever needs them, use placeholders only. Book titles in `seedBooks` are sample data, not credentials.
- There is no server and no privileged secret. Book records are supposed to stay in `localStorage`. Do not move them to a server, and do not put secrets, tokens, or privileged operations into client code, `localStorage`, or the Vite bundle. If a task seems to need a secret, stop and ask.
- Treat form input and stored JSON as untrusted. Keep using `BookForm` checks before adding a book and `isBook` inside `loadBooks` before using stored records. Do not parse `localStorage` and render or persist the result without that check.
- `vite.config.ts` and `index.html` set no security headers. Do not claim headers exist. Do not weaken `BookForm` or `isBook` without explicit approval. If headers or an equivalent control are added later, do not weaken them without explicit approval.

## Scope and implementation

- Make the smallest change that fulfills the request.
- Preserve current behavior, the `book-stack-3d:v1` JSON shape, and the user's uncommitted files.
- Do not refactor unrelated code, hand-edit generated output (`dist/`, `node_modules/`, `*.tsbuildinfo`), or add features the request did not ask for. Do not add a test runner, ESLint, Prettier, auth, routing, or a backend unless asked.
- Ask before implementing only when the request is ambiguous in a way that forces a choice of data format, persistence, a security boundary, or behavior that contradicts an existing spec.
- For a minor visual or copy difference, make the smallest change and report the assumption and what to confirm. Do not stop the task for that.
- Before changing how Vite, React, React Three Fiber, drei, or Three.js is used, read the docs and deprecation notes installed under `node_modules` for that package.
- If a tool inserts an agent-managed block, keep its markers and the notes inside it. Edit that block only when the task requires it.

## Verification before reporting completion

When a change affects code, configuration, or types, run these from the repository root before saying the work is done. Report each as succeeded, failed, or not run. A documentation-only change, or an environment where `node_modules` cannot be used, may be reported as not run; include the command and the reason. Do not describe a check as passed if it did not finish.

- `npm run lint` — oxlint, using `.oxlintrc.json`.
- `npm test` — Node's test runner on `tests/storage.test.ts` and `tests/stackLayout.test.ts`. No extra test dependency.
- `npm run build` — `tsc -b && vite build`. This is the typecheck. There is no `typecheck` script. To typecheck without emitting a bundle, run `npx tsc -b` (same project references as `build`, including `tsconfig.test.json`).

Not applicable while `package.json` has no such script:

- `npm start` — does not apply while there is no `start` script. Local viewing is `npm run dev` (README: http://localhost:5173/). `npm run preview` serves the `build` output. Neither is a pass/fail check.

If a check fails or cannot be run, give the command and the reason. Separate failures in code or types from environment or sandbox limits (missing Node, install blocked, port in use).

Install dependencies only when required, and only with npm from the committed lockfile: `npm ci`. Do not use pnpm, yarn, or bun. Do not change `package-lock.json` unless the task itself changes dependencies.

## Configuration references

Re-read these when the stack, scripts, storage, or security boundary changes, then update this file. Follow the contracts below. If a path moves, update the path and keep the contract.

- `package.json`, `package-lock.json` — npm scripts, dependencies, lockfileVersion 3. While `package.json` has no `start` script, that command stays out of the completion checks. `npm test` is a completion check.
- `README.md` — stack, storage, and scripts as documented
- `.gitignore` — `node_modules`, `dist`, `.env`, `.env.*`, `!.env.example`
- `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `.oxlintrc.json`, `index.html` — bundler, TypeScript project references, lint, and document entry
- Persistence: `src/lib/storage.ts` (`book-stack-3d:v1`, `isBook`, `loadBooks`, `saveBooks`) and the `Book` fields in `src/types.ts`
- Input and first load: the form that creates books (currently `src/components/BookForm.tsx`) and the seed pile (currently `src/data/seedBooks.ts`)
- Areas, not a file inventory: app entry and wiring (`index.html`, `src/main.tsx`, `src/App.tsx`), `src/components/`, `src/lib/`, `src/data/`, `public/`
