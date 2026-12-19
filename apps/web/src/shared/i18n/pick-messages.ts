/**
 * Copy the given namespaces of a dictionary.
 * @param messages - the whole dictionary
 * @param namespaces - namespaces to keep
 */
export function pickMessages<M extends object, N extends keyof M>(
  messages: M,
  namespaces: readonly N[],
): Pick<M, N>;
// One signature for every dictionary: the compiler can't link the picked
// entries to Pick<M, N>, the overload above types them.
export function pickMessages(
  messages: object,
  namespaces: readonly PropertyKey[],
): object {
  return Object.fromEntries(
    Object.entries(messages).filter(([namespace]) =>
      namespaces.includes(namespace),
    ),
  );
}
