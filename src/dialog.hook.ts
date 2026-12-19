import { useCallback, useId, useState } from "react";

import type { GraftDialog, UseGraftDialogOptions } from "./dialog.type.js";
import { sanitizeSyntheticEvent } from "./sanitize-event.helper.js";

export const useGraftDialog = <T>({ isActiveOnLoad = false }: UseGraftDialogOptions = {}): GraftDialog<T> => {
  const id = useId();
  const [isActive, setIsActive] = useState(isActiveOnLoad);
  const [storage, setStorage] = useState<T | null>(null);

  const open = useCallback((payload: T | null = null) => {
    setStorage(() => sanitizeSyntheticEvent(payload));
    setIsActive(true);
  }, []);

  const close = useCallback(() => {
    setIsActive(false);
  }, []);

  return { id, isActive, storage, open, close };
};
