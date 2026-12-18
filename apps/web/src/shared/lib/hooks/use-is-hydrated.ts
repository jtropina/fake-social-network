import { useSyncExternalStore } from "react";

const subscribeToNothing = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export function useIsHydrated() {
  return useSyncExternalStore(
    subscribeToNothing,
    getSnapshot,
    getServerSnapshot,
  );
}
