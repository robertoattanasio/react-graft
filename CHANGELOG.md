# react-graft

## 2.0.4

### Patch Changes

- 690932f: Docs: the rules for agents move to `AGENTS.md`, and the README links the contributing guide.

## 2.0.3

### Patch Changes

- 30c29c0: Shared tooling: the scripts, the Prettier and ESLint configs and the release workflow now come from `@robertoattanasio/tools`.

## 2.0.2

### Patch Changes

- 08f1875: The source files are reorganised: `index.ts` and `hooks.ts` sit at the package root and `src` is flat, one file per role (`graft.tsx`, `dialog.hook.ts`, `dialog.type.ts`). Nothing changes in the API: `react-graft` and `react-graft/hooks` are imported as before.

## 2.0.1

### Patch Changes

- 218b1e4: The docs ship in the package and can be imported: `react-graft/README.md`, `react-graft/docs/*`, `react-graft/package.json`. Every table of options says whether the option is required, and every hook lists what it returns under its own heading. The docs moved to [dev.robertoattanasio.com/en/react-graft](https://dev.robertoattanasio.com/en/react-graft).
- 710b37b: The pages of the hooks moved out of `docs/hooks/`, one file per hook named after it: `docs/use-graft-alert.md`.

## 2.0.0

### Major Changes

- 3fb72ed: `use()` returns a tracked snapshot: a component re-renders only when a field it read has changed, nested fields included, with no selectors and no `memo`, `useMemo` or `useCallback`. Functions in the value keep a stable identity and always call the latest render's function. The context holds a stable store, read through `useSyncExternalStore`, and the tracking is done by `proxy-compare`, the only dependency.

  The API is unchanged. Upgrading: a component that read a field only inside an event handler used to see the latest value because it re-rendered with the provider; read that field in render, or call a function from the hook. See "Upgrading from 1.x" in the README.

## 1.1.0

### Minor Changes

- aa658f3: The eight state hooks are back, from their own entry: `react-graft/hooks`.

  `useGraftAlert`, `useGraftAuth`, `useGraftCounter`, `useGraftDialog`, `useGraftPopover`, `useGraftReload`, `useGraftStep` and `useGraftStore`, with their types. Each returns one object with an `id` from `useId`, ready to be the `graft` of `createGraft`. The root entry is unchanged: `react-graft` still exports only `createGraft`, and a project that never imports `react-graft/hooks` never loads them.

  Two fixes over the hooks removed in 1.0.0:

  - `useGraftDialog`, `useGraftPopover` and `useGraftAlert` keep the payload in state, so calling `open` with a new payload while already open re-renders with it.
  - `useGraftStep` updates `history` together with `step`, instead of one render later.

## 1.0.1

### Patch Changes

- ef9d876: Remove the `development` condition from `exports`. Bundlers in development mode received the TypeScript source instead of the compiled build; every environment now resolves `dist`.

## 1.0.0

### Major Changes

- react-graft is `createGraft`, and nothing else.

  The eight state hooks — `useGraftStore`, `useGraftAuth`, `useGraftDialog`, `useGraftPopover`, `useGraftAlert`, `useGraftStep`, `useGraftCounter`, `useGraftReload` — are no longer exported, and neither are their types. They were patterns worth writing once, not a library: what the package does is turn a hook into a context, and which hooks those are is the caller's business. The documentation shows them instead, as code you own.

  Migrating: lift the hooks you were using out of the 0.3.0 source into your own project. They depend on nothing but React, so they keep working unchanged.

  `inject` now receives the value. `GraftInject` is `(value: TValue) => void`, typed through `NoInfer<TValue>` so the entries read the value without taking part in inferring it — `TValue` still comes from `graft` and from nowhere else. An injected hook no longer has to name the constant that mounts it, which also removes the trap that made `inject: [useInject]` work only when `useInject` was a hoisted function declaration. Injected hooks that took no argument are unaffected.

  `react-dom` is out of `peerDependencies`. The package never imported it, and now says so.

## 0.3.0

### Minor Changes

- 221916b: `useGraftPopover` added: the same shape as `useGraftDialog` — `isActive`, `storage`, `open`, `close` and `id` — plus an `anchorRef` for the element that opens it. The ref is created and handed over, never read: it is typed by the caller through a second type parameter (`useGraftPopover<Payload, HTMLButtonElement>`), so a renderer that needs the trigger has it and one that leans on the layout around it can ignore it.

  The rule on what a hook may hold now says renderer instead of element: the package depends on `react` and never on `react-dom`, and nothing in it names a type that belongs to one platform. A ref is state like any other — a hook may carry one, as long as it does not know what will end up inside it.

## 0.2.0

### Minor Changes

- d4d8c15: Keep the graft's context private, read it through a dedicated empty sentinel, and let `useGraftStore` hold the type you asked for.

  `createGraft` no longer returns the React context itself: `Graft<TOptions, TValue>` is now a plain object of `Provider`, `use` and `displayName`, and no longer extends `Context<TValue | null>`. Mounting the graft as a provider directly (`<MyGraft value={...}>`) or reading it with `useContext(MyGraft)` no longer typechecks — the provider is the only way to supply a value, so a reader can never receive one the hook did not produce. The provider also gets a `displayName` of its own, next to the one already set on the context.

  `use()` detects a missing provider with an internal symbol instead of a `null` check, so a graft whose hook returns `0`, `false`, `""` or `NaN` reads that value instead of throwing "was read outside its provider". `use()` now returns exactly `TValue`, without the previous `NonNullable` narrowing.

  `useGraftStore<T>` is a `useState` with a reset, and nothing more. `value` is `T` rather than `T | null`, so a store holds what its type says and reads need no `?? fallback`; nullability is the caller's to declare, with `useGraftStore<T | null>`. Consequently `defaultValue` is required and takes a value rather than a value or a factory — compute it beforehand if it has to be built — and `cleanValue` is gone: it was `resetValue` on a nullable store, and where `null` is a legitimate value `setValue(null)` says it plainly.

  Migrating: add the `T | null` you were relying on and drop the fallbacks that went with it, replace `defaultValue: () => build()` with a value, and replace `cleanValue()` with `setValue(null)` or `resetValue()`.

  Still experimental, still `0.x`: these are breaking changes shipped as a minor.
