# createGraft

Turns a hook into a context: a `Provider` that runs the hook, and a `use` that reads its value.

```ts
createGraft<TOptions, TValue>(options: CreateGraftOptions<TOptions, TValue>): Graft<TOptions, TValue>
```

| Option   | Type                             | Required | Default   |                                                          |
| -------- | -------------------------------- | -------- | --------- | -------------------------------------------------------- |
| `graft`  | `(options: TOptions) => TValue`  | yes      |           | the hook the provider runs                               |
| `inject` | `readonly GraftInject<TValue>[]` |          | `[]`      | hooks run inside the provider, see [inject](./inject.md) |
| `name`   | `string`                         |          | `"Graft"` | shown in React DevTools and in the error message         |

## Returns

| Field         | Type                                                        |                                         |
| ------------- | ----------------------------------------------------------- | --------------------------------------- |
| `Provider`    | `(props: TOptions & { children?: ReactNode }) => ReactNode` | runs the hook, provides its value       |
| `use`         | `() => TValue`                                              | reads the value of the nearest provider |
| `displayName` | `string`                                                    | `name`                                  |

Types: `CreateGraftOptions`, `Graft`, `GraftInject`.

## Behavior

- The provider's props, without `children`, are passed to the hook as its options object. Their types come from the hook's signature.
- Each provider is an independent instance of the hook. Two providers, two states.
- `use()` throws `"<name> was read outside its provider."` outside a provider.
- The context isn't returned: mounting the provider is the only way to supply a value.
- The value is expected to be a plain object. An array is provided as it is and tracked item by item, but its functions are not wrapped. Anything else, a primitive or a class instance, is provided as it is and compared by identity.
- `use()` returns a tracked snapshot of the value: a reader re-renders only when a field it read has changed, nested fields included. The provider re-rendering with the same fields re-renders no reader.
- A function at the top level of the value is wrapped once: its identity never changes, and it always calls the function of the latest render. Inline functions in the hook are fine, and so are they in effect dependencies. Functions inside a nested object are provided as they are.
- Calling a wrapped function whose field is no longer a function throws `"<field> is not a function anymore."`.
- `Graft.use` and the injected hooks have hook names, so `react-hooks/rules-of-hooks` checks them.
- Nothing here renders an element, touches the DOM or uses a browser API.

## Tracking

The snapshot `use()` returns is a proxy that records the fields read during render, through [proxy-compare](https://www.npmjs.com/package/proxy-compare). When the hook's value changes, a reader re-renders only if a field it recorded changed.

- Read the fields in the component that needs them: destructuring in render is the usual way.
- A nested object read from the snapshot is tracked too: reading `storage.customer` re-renders only when `customer` changes, not when `storage` is a new object with the same `customer`.
- A field read only inside an event handler isn't tracked: the handler sees the value from the component's last render. Read the field in render, or call a function from the hook, which always sees the latest state. See the example below.
- A reader that passes the whole snapshot on, to a child or to `JSON.stringify`, reads every field and re-renders on every change.
- The snapshot is a new object whenever a field changes: don't use it as a whole in `memo`, `useMemo` or effect dependencies. Use its fields.

### Where you read a field

What counts is where a field is read, not how. Both of these read `position` during render, so both re-render when it changes:

```tsx
const Position = () => {
  const { position } = GraftPlayer.use();

  return <span>{position}</span>;
};
```

```tsx
const Position = () => {
  const player = GraftPlayer.use();

  return <span>{player.position}</span>;
};
```

This one reads `position` only when the button is clicked. During render it reads nothing, and a reader that reads nothing follows everything: it re-renders at every change of the graft, whatever the field. The click shares the right position, at the cost of renders it doesn't need:

```tsx
const ShareButton = () => {
  const player = GraftPlayer.use();

  return <button onClick={() => share(player.position)}>Share</button>;
};
```

Read the field in render, so the component follows only that one:

```tsx
const ShareButton = () => {
  const { position } = GraftPlayer.use();

  return <button onClick={() => share(position)}>Share</button>;
};
```

Or let the hook do it with a function, which always sees the latest state and never re-renders the button:

```tsx
const usePlayer = () => {
  const [position, setPosition] = useState(0);
  const shareCurrent = () => share(position);

  return { position, shareCurrent };
};

const ShareButton = () => {
  const { shareCurrent } = GraftPlayer.use();

  return <button onClick={shareCurrent}>Share</button>;
};
```

## Publishing

- The provider computes the snapshot while it renders, so components that mount in the same render, such as children of a provider whose type just changed, read the new value at once.
- Readers already mounted are notified in a layout effect of the provider, before the browser paints.
- If React discards a render, in a transition or under Suspense, the store keeps the snapshot of that render until the next commit, and a reader that re-renders in between shows it for one render.

## Example

A hook from `react-graft/hooks`, with its type argument:

```tsx
import { createGraft } from "react-graft";
import { useGraftDialog } from "react-graft/hooks";

export const GraftSheet = createGraft({
  name: "GraftSheet",
  graft: useGraftDialog<string>,
});

<GraftSheet.Provider isActiveOnLoad={false}>
  <Page />
</GraftSheet.Provider>;
```
