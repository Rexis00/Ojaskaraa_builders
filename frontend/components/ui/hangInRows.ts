/**
 * Splits framed photos into rows that each fill the full width at one shared
 * height, the way pictures are hung on a gallery wall. Tries every split and
 * keeps the one whose row heights sit closest to `target`.
 */
export function hangInRows<T extends { ratio: number }>(items: T[], target = 330, width = 1120): T[][] {
  const height = (row: T[]) => (width - (row.length - 1) * 40 - row.length * 38) / row.reduce((sum, p) => sum + p.ratio, 0);
  const best: { cost: number; from: number }[] = [{ cost: 0, from: 0 }];
  for (let end = 1; end <= items.length; end++) {
    best[end] = { cost: Infinity, from: end - 1 };
    for (let from = Math.max(0, end - 5); from < end; from++) {
      const off = (height(items.slice(from, end)) - target) / target;
      const cost = best[from].cost + off * off;
      if (cost < best[end].cost) best[end] = { cost, from };
    }
  }
  const rows: T[][] = [];
  for (let end = items.length; end > 0; end = best[end].from) rows.unshift(items.slice(best[end].from, end));
  return rows;
}
