import * as k from "./iso/iso-kit";
import { P, pointOf, iconMatrix } from "./decisions-geometry";
import { litSides, lightOf, toneOf } from "./iso/lit";

export const T = 14;
export const PLATE = { x: -48, y: -48, w: 96, d: 96, r: 4 };
export const OPEN = { x: -28, y: -28, w: 56, d: 56, r: 12 };
export const C = OPEN.r;
export const R = C - 2;
export const REACH = OPEN.w / 2 - C;
export const BAND = (PLATE.w / 2 + OPEN.w / 2) / 2;

const STEPS = 24;
const plateRing = k.ringOf(PLATE, 8);
const light = lightOf(P);
const viewer = k.towardViewer(P);
const edge = k.ringOf(OPEN, STEPS);
const area = edge.reduce((sum, [x, y], i) => { const [nx, ny] = edge[(i + 1) % edge.length]!; return sum + x * ny - nx * y; }, 0);

export const ring = (z: number) => k.pathOf(edge.map(([x, y]) => pointOf([x, y, z])), true);

export const LEVELS = [
  { name: "Factory", at: [-1, -1] },
  { name: "Language", at: [1, -1] },
  { name: "Components", at: [1, 1] },
  { name: "Ontology", at: [-1, 1] },
] as const;
export const levelMatrix = (at: readonly number[], h: number) => iconMatrix({ at: [at[0]! * BAND, at[1]! * BAND, h], size: 15, icon: "sparkles" });

export function plateSvg(h: number) {
  const plate = k.slabOf(PLATE, 0, Math.max(h, 0.01), P, 4, 0);
  const faces = litSides(plateRing, 0, Math.max(h, 0.01), P).map((f) => `<path class="face" d="${f.d}" style="--t:${f.t}%"/>`).join("");
  return `<path class="fill" d="${plate.fill}"/>${faces}<path class="top" d="${plate.top}" fill="url(#jig-plate)"/><path class="edge" d="${plate.outline}"/><path class="crease" d="${plate.crease}"/>`;
}

// Only lines that cross the floor: Safari on iOS ignores the floor clip inside the opening clip.
const floorGrid = (() => {
  const lines: string[] = [];
  for (let v = -48; v <= 48; v += 16) {
    if (v <= OPEN.x || v >= OPEN.x + OPEN.w) continue;
    lines.push(k.pathOf([pointOf([v, OPEN.y, 0]), pointOf([v, OPEN.y + OPEN.d, 0])]));
    lines.push(k.pathOf([pointOf([OPEN.x, v, 0]), pointOf([OPEN.x + OPEN.w, v, 0])]));
  }
  return lines.join("");
})();

export function wellSvg(h: number) {
  const walls = edge
    .map(([x0, y0], i) => {
      const [x1, y1] = edge[(i + 1) % edge.length]!;
      const [dx, dy] = [x1 - x0, y1 - y0];
      const len = Math.hypot(dx, dy) || 1;
      const [nx, ny] = area > 0 ? [-dy / len, dx / len] : [dy / len, -dx / len];
      if (nx * viewer[0] + ny * viewer[1] <= 0) return "";
      const d = k.pathOf([pointOf([x0, y0, h]), pointOf([x1, y1, h]), pointOf([x1, y1, 0]), pointOf([x0, y0, 0])], true);
      return `<path class="wall" d="${d}" style="--t:${toneOf(-nx, -ny, light)}%"/>`;
    })
    .join("");
  const floor = ring(0);
  return `<path class="well" d="${ring(h)}"/>${walls}<path class="floor" d="${floor}" fill="url(#jig-floor)"/><path d="${floor}" fill="url(#jig-light)"/><path class="grid floor-grid" d="${floorGrid}" clip-path="url(#jig-floor-clip)"/>`;
}

export function columnSvg(h: number) {
  let out = "";
  for (let z = h; z < T; z += 1) out += `<path d="${ring(z)}"/>`;
  return out + `<path d="${ring(T)}"/>`;
}

const o = pointOf([0, 0, 0]);
const ax = pointOf([1, 0, 0]);
const ay = pointOf([0, 1, 0]);
const az = pointOf([0, 0, 1]);
export const AFFINE = {
  o,
  x: [ax[0] - o[0], ax[1] - o[1]],
  y: [ay[0] - o[0], ay[1] - o[1]],
  z: [az[0] - o[0], az[1] - o[1]],
};
