// Calibrated plates. d and t are the real diameter and thickness in mm,
// so the drawn bar is to scale.
export const PLATES = {
  kg: [
    { w: 25, color: "red", d: 450, t: 27 },
    { w: 20, color: "blue", d: 450, t: 22.5 },
    { w: 15, color: "yellow", d: 400, t: 21 },
    { w: 10, color: "green", d: 325, t: 21 },
    { w: 5, color: "white", d: 228, t: 21.5 },
    { w: 2.5, color: "red", d: 190, t: 16 },
    { w: 1.25, color: "steel", d: 160, t: 12 },
  ],
  lb: [
    { w: 45, color: "blue", d: 450, t: 22.5 },
    { w: 35, color: "yellow", d: 400, t: 21 },
    { w: 25, color: "green", d: 325, t: 21 },
    { w: 10, color: "white", d: 228, t: 21.5 },
    { w: 5, color: "red", d: 190, t: 16 },
    { w: 2.5, color: "steel", d: 160, t: 12 },
  ],
};

export const BARS = {
  standard: { kg: 20, lb: 45 },
  light: { kg: 15, lb: 35 },
  training: { kg: 10, lb: 25 },
};

export function plateSpec(weight, unit) {
  return PLATES[unit].find((p) => p.w === weight);
}

// Weights are compared in hundredths, so 0.1 + 0.2 never bites.
const cents = (n) => Math.round(n * 100);

// Fewest plates that make up the total. `leftover` is what the smallest
// plates can't reach (for the whole bar, not one side).
export function platesPerSide(total, unit, barWeight) {
  let side = Math.floor((cents(total) - cents(barWeight)) / 2);
  if (!(side > 0)) return { plates: [], leftover: 0 };
  const plates = [];
  for (const { w } of PLATES[unit]) {
    while (side >= cents(w)) {
      plates.push(w);
      side -= cents(w);
    }
  }
  return { plates, leftover: (side * 2) / 100 };
}

export function barTotal(plates, barWeight) {
  return (
    (cents(barWeight) + 2 * plates.reduce((sum, w) => sum + cents(w), 0)) / 100
  );
}
