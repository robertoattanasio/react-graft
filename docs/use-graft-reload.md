# useGraftReload

A flag that turns on, then off again after a delay: a way to unmount and mount a subtree again.

```ts
useGraftReload(options?: UseGraftReloadOptions): GraftReload
```

| Option  | Type     | Required | Default |                                         |
| ------- | -------- | -------- | ------- | --------------------------------------- |
| `delay` | `number` |          | `0`     | milliseconds `isReloading` stays `true` |

## Returns

| Field         | Type         |                              |
| ------------- | ------------ | ---------------------------- |
| `id`          | `string`     | from `useId`                 |
| `isReloading` | `boolean`    |                              |
| `onReload`    | `() => void` | sets `isReloading` to `true` |

## Behavior

- `isReloading` goes back to `false` after `delay`, in a timeout.
- Calling `onReload` while reloading does nothing more.

## Example

```tsx
export const GraftGallery = createGraft({ name: "GraftGallery", graft: useGraftReload });

const Gallery = () => {
  const { isReloading, onReload } = GraftGallery.use();

  if (isReloading) return null;

  return <button onClick={onReload}>Reload</button>;
};
```
