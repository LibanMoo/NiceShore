import { useSyncExternalStore } from "react";
import { useColorScheme as useRNColorScheme } from "react-native";

// Nothing to subscribe to: the value only changes once, from server render to browser.
const subscribe = () => () => {};

/**
 * To support static rendering, this value needs to be re-calculated on the client side for web.
 * During server rendering and hydration this is 'light'; in the browser it is the real scheme.
 */
export function useColorScheme() {
  const hasHydrated = useSyncExternalStore(
    subscribe,
    () => true, // in the browser
    () => false, // on the server and while hydrating
  );
  const colorScheme = useRNColorScheme();

  return hasHydrated ? colorScheme : "light";
}
