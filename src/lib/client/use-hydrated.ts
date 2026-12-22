import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** true solo en el cliente tras hidratar: evita desajustes al leer localStorage. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}
