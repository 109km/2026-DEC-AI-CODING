// Whistle layer disabled for the Jeep (no steam locomotive chime whistle).
export const CALLS = {};
export const MIN_GAP = 24;

export function createWhistle() {
  return {
    update() {},
    teleport() {},
    cut() {},
    welcome() {},
    play() {},
    get calls() { return 0; },
  };
}
