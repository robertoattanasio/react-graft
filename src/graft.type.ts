import type { ReactNode } from "react";

import type { GRAFT_EMPTY } from "./graft.constant.js";

export type GraftEmpty = typeof GRAFT_EMPTY;

export type GraftInject<TValue> = (value: TValue) => void;

export type CreateGraftOptions<TOptions, TValue> = {
  graft: (options: TOptions) => TValue;
  inject?: readonly GraftInject<NoInfer<TValue>>[];
  name?: string;
};

export type Graft<TOptions, TValue> = {
  Provider: (props: TOptions & { children?: ReactNode }) => ReactNode;
  use: () => TValue;
  displayName: string;
};

export type GraftCaller = (...argList: unknown[]) => unknown;

export type GraftStore<TValue> = {
  value: TValue;
  snapshot: TValue;
  caller: Map<string, GraftCaller>;
  listener: Set<() => void>;
};
