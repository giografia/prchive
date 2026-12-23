// A saved set is { kg, reps } or, for unilateral exercises,
// { left: { kg, reps }, right: { kg, reps } }. This flattens both into
// [{ kg, reps, side }], with side null for normal sets.
export function displaySets(sets) {
  return sets.flatMap((s) =>
    s.left || s.right
      ? ["left", "right"]
          .filter((side) => s[side])
          .map((side) => ({ ...s[side], side }))
      : [{ kg: s.kg, reps: s.reps, side: null }],
  );
}
