// Asphalt road surface: no steel rail joint clickety-clack. Keeps the same interface for engine.js.
export const LOOKAHEAD = 0.16;

export function arrival(gap, S) {
  const v = S.v + 0.5 * S.accel * (gap / Math.max(0.5, S.v));
  return gap / Math.max(S.v * 0.6, v);
}

export function layoutAxles(vehicles) {
  const bogies = [];
  const axles = [];
  for (const v of vehicles) {
    bogies.push({ vehicle: v.index, local: 0, weight: 1, rate: 1 });
    axles.push({ vehicle: v.index, bogie: bogies.length - 1, back: v.pivotFront });
    axles.push({ vehicle: v.index, bogie: bogies.length - 1, back: v.pivotRear });
  }
  return { bogies, axles };
}

export function createRails(graph, { consist }) {
  const { bogies, axles } = layoutAxles(consist.vehicles);
  return {
    update() {},
    reset() {},
    cancel() {},
    requeue() {},
    axles,
    bogies,
    get scheduled() { return 0; },
    get live() { return 0; },
  };
}
