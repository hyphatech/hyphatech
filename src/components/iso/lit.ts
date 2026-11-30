/* A face's tone, 0 (turned from the light) to 100, is lit.css's `--t`. */
import * as k from "./iso-kit";
import type { Plane, Projection } from "./iso-kit";

export function lightOf(P: Projection): Plane {
  const a = ((P.azimuth ?? k.AZIMUTH) * Math.PI) / 180;
  return [-Math.sin(a), Math.cos(a)];
}

export const toneOf = (nx: number, ny: number, [lx, ly]: Plane) => Math.round(((nx * lx + ny * ly + 1) / 2) * 100);

/* The side faces of a prism on `ring` that turn to the viewer. */
export function litSides(ring: Plane[], z0: number, z1: number, P: Projection) {
  const n = ring.length;
  const ccw = ring.reduce((s, [x, y], i) => { const [x2, y2] = ring[(i + 1) % n]!; return s + x * y2 - x2 * y; }, 0) > 0;
  const view = k.towardViewer(P);
  const light = lightOf(P);
  const at = (x: number, y: number, z: number) => k.iso([x, y, z], P);
  const out: { d: string; t: number }[] = [];
  for (let i = 0; i < n; i++) {
    const [x0, y0] = ring[i]!, [x1, y1] = ring[(i + 1) % n]!;
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    const [nx, ny] = ccw ? [(y1 - y0) / L, -(x1 - x0) / L] : [-(y1 - y0) / L, (x1 - x0) / L];
    if (nx * view[0] + ny * view[1] <= 1e-9) continue;
    out.push({ d: k.pathOf([at(x0, y0, z1), at(x1, y1, z1), at(x1, y1, z0), at(x0, y0, z0)], true), t: toneOf(nx, ny, light) });
  }
  return out;
}
