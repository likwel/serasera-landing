/**
 * Faux client tRPC : même interface que dans l'application Serasera
 * (`trpc.<routeur>.<procédure>.useQuery()`, `trpc.useUtils()`…), mais les réponses
 * viennent de `src/mocks/` au lieu d'un serveur. Les composants copiés restent inchangés.
 */
import { resolveMock } from "@/mocks/api";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { useMemo } from "react";

/** Petite latence : les squelettes de chargement restent visibles, comme en vrai. */
const MOCK_DELAY_MS = 250;

async function call(path: string, input: unknown) {
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY_MS));
  return resolveMock(path, input);
}

const keyOf = (path: string, input?: unknown) => (input === undefined ? [path] : [path, input]);

/** Construit `a.b.c` à la volée et mémorise chaque nœud (références stables entre les rendus). */
function pathProxy(path: string[], leaf: (path: string, name: string) => unknown, isLeaf: (name: string) => boolean): any {
  const cache = new Map<string, unknown>();
  return new Proxy(Object.create(null), {
    get(_target, property) {
      if (typeof property !== "string") return undefined;
      if (!cache.has(property)) {
        cache.set(property, isLeaf(property) ? leaf(path.join("."), property) : pathProxy([...path, property], leaf, isLeaf));
      }
      return cache.get(property);
    },
  });
}

const HOOKS = new Set(["useQuery", "useMutation", "useInfiniteQuery"]);
const UTILS = new Set(["invalidate", "setData", "getData", "cancel", "fetch", "prefetch", "setInfiniteData"]);

function createHook(path: string, hook: string) {
  if (hook === "useMutation") {
    return function useMockMutation(options?: object) {
      return useMutation({ mutationFn: (input?: unknown) => call(path, input), ...options });
    };
  }
  if (hook === "useInfiniteQuery") {
    return function useMockInfiniteQuery(input?: unknown, options?: object) {
      return useInfiniteQuery({
        queryKey: keyOf(path, input),
        queryFn: () => call(path, input),
        initialPageParam: null,
        getNextPageParam: () => undefined,
        ...options,
      });
    };
  }
  return function useMockQuery(input?: unknown, options?: object) {
    return useQuery({ queryKey: keyOf(path, input), queryFn: () => call(path, input), ...options });
  };
}

function createUtils(client: QueryClient) {
  const method = (path: string, name: string) => {
    switch (name) {
      case "invalidate": return (input?: unknown) => client.invalidateQueries({ queryKey: keyOf(path, input) });
      case "cancel": return (input?: unknown) => client.cancelQueries({ queryKey: keyOf(path, input) });
      case "getData": return (input?: unknown) => client.getQueryData(keyOf(path, input));
      case "setData":
      case "setInfiniteData": return (input: unknown, updater: unknown) => client.setQueryData(keyOf(path, input), updater as never);
      case "fetch": return (input?: unknown, options?: object) => client.fetchQuery({ queryKey: keyOf(path, input), queryFn: () => call(path, input), ...options });
      default: return (input?: unknown, options?: object) => client.prefetchQuery({ queryKey: keyOf(path, input), queryFn: () => call(path, input), ...options });
    }
  };
  return pathProxy([], method, name => UTILS.has(name));
}

function useUtils() {
  const client = useQueryClient();
  return useMemo(() => createUtils(client), [client]);
}

const routers = pathProxy([], createHook, name => HOOKS.has(name));

export const trpc: any = new Proxy(Object.create(null), {
  get(_target, property) {
    if (property === "useUtils") return useUtils;
    return typeof property === "string" ? routers[property] : undefined;
  },
});
