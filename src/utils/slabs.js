// Slab size that keeps a stack at 10 slabs or fewer.
export function slabStep(max) {
  return [1, 2, 2.5, 5, 10, 20, 25, 50].find((s) => max / s <= 10) ?? 100;
}
