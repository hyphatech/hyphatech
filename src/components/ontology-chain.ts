type Relation = { from: string; to: string };

/* A lookup joined through the Ontology: from its first concept, the
   shortest chain of relations to the nearest not yet joined, until all are.
   Only concepts `has` admits are walked. */
export function chainer(relations: Relation[]) {
  const neighbours = new Map<string, string[]>();
  for (const { from, to } of relations) {
    neighbours.set(from, [...(neighbours.get(from) ?? []), to]);
    neighbours.set(to, [...(neighbours.get(to) ?? []), from]);
  }
  return (ids: Set<string>, has: (id: string) => boolean) => {
    const joined = new Set<string>(), edges: [string, string][] = [];
    const want = [...ids].filter(has);
    if (want.length) joined.add(want[0]!);
    while (want.some((x) => !joined.has(x))) {
      const prev = new Map<string, string | null>([...joined].map((x) => [x, null]));
      const queue = [...joined];
      let hit: string | null = null;
      while (queue.length && !hit) {
        const x = queue.shift()!;
        for (const y of neighbours.get(x) ?? []) {
          if (prev.has(y) || !has(y)) continue;
          prev.set(y, x);
          if (ids.has(y)) { hit = y; break; }
          queue.push(y);
        }
      }
      if (!hit) break;
      for (let y: string = hit; prev.get(y); y = prev.get(y)!) { edges.push([prev.get(y)!, y]); joined.add(y); }
    }
    return { joined, edges };
  };
}
