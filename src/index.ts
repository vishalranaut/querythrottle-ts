export type Field =
  | { name: string; weight?: number; fanout?: number; children?: Field[] }
  | { spread: string };
export function estimate(
  roots: Field[],
  fragments: Record<string, Field[]>,
  budget: bigint,
) {
  const active = new Set<string>(),
    cache = new Map<string, Map<number, bigint>>();
  if (budget < 0n) throw Error("invalid budget");
  function cost(f: Field, depth: number): bigint {
    if (depth > 128) throw Error("depth limit");
    if ("spread" in f) {
      const key = f.spread;
      if (!Object.hasOwn(fragments, key) || active.has(key))
        throw Error("cycle or unknown fragment");
      // A deeper spread has a smaller remaining traversal budget.
      const byDepth = cache.get(key) ?? new Map<number, bigint>();
      cache.set(key, byDepth);
      const hit = byDepth.get(depth);
      if (hit !== undefined) return hit;
      active.add(key);
      const sum = fragments[key].reduce((v, x) => v + cost(x, depth + 1), 0n);
      active.delete(key);
      byDepth.set(depth, sum);
      return sum;
    }
    const w = f.weight ?? 1,
      n = f.fanout ?? 1;
    if (!Number.isSafeInteger(w) || !Number.isSafeInteger(n) || w < 0 || n < 0)
      throw Error("invalid cost");
    return (
      BigInt(w) +
      BigInt(n) *
        (f.children ?? []).reduce((v, x) => v + cost(x, depth + 1), 0n)
    );
  }
  const paths = roots
    .map((f) => ({ key: "spread" in f ? f.spread : f.name, cost: cost(f, 0) }))
    .sort((a, b) => (a.cost === b.cost ? 0 : a.cost > b.cost ? -1 : 1));
  const total = paths.reduce((s, p) => s + p.cost, 0n);
  return { total, allowed: total <= budget, paths };
}
