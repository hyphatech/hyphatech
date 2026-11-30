import { reducedMotion, whileVisible } from "../lib/motion";
import { tone } from "./stage";
import * as kit from "../components/iso/iso-kit";
import { T, R, REACH, LEVELS, ring, plateSvg, wellSvg, columnSvg, levelMatrix, AFFINE } from "../components/jig-geometry";
import { P, iconMatrix } from "../components/decisions-geometry";

const G = [0, 0];
function sdBox(x: number, y: number, half: number, r: number) {
  const qx = Math.abs(x) - half + r;
  const qy = Math.abs(y) - half + r;
  if (qx > 0 && qy > 0) {
    const l = Math.hypot(qx, qy);
    G[0] = (Math.sign(x) * qx) / l;
    G[1] = (Math.sign(y) * qy) / l;
    return l - r;
  }
  if (qx > qy) {
    G[0] = Math.sign(x) || 1;
    G[1] = 0;
    return qx - r;
  }
  G[0] = 0;
  G[1] = Math.sign(y) || 1;
  return qy - r;
}
const sdBase = (x: number, y: number) => sdBox(x, y, 64, 4);

const calm = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 0.5 - Math.cos(Math.PI * x) / 2);
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const rand = () => Math.random() * 2 - 1;

class Dust {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  width = 0;
  height = 0;
  s = 1;
  ox = 0;
  oy = 0;
  private acc = new Float32Array(0);
  private image: ImageData | undefined;
  private px = new Uint32Array(0);
  private touched = new Int32Array(0);
  private count = 0;
  private last = new Int32Array(0);
  private lastCount = 0;
  private rgb: number;
  constructor(canvas: HTMLCanvasElement, [r, g, b]: [number, number, number]) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d")!;
    this.rgb = (b << 16) | (g << 8) | r;
  }
  resize(width: number, height: number) {
    this.width = Math.max(1, Math.round(width));
    this.height = Math.max(1, Math.round(height));
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.image = this.context.createImageData(this.width, this.height);
    this.px = new Uint32Array(this.image.data.buffer);
    this.acc = new Float32Array(this.width * this.height);
    this.touched = new Int32Array(this.width * this.height);
    this.last = new Int32Array(this.width * this.height);
    this.count = this.lastCount = 0;
  }
  plot(X: number, Y: number, w: number) {
    const ix = ((X - this.ox) * this.s) | 0;
    const iy = ((Y - this.oy) * this.s) | 0;
    if (ix < 0 || iy < 0 || ix >= this.width || iy >= this.height) return;
    const k = iy * this.width + ix;
    if (this.acc[k] === 0) this.touched[this.count++] = k;
    this.acc[k] += w;
  }
  put() {
    if (!this.image) return;
    for (let i = 0; i < this.lastCount; i++) this.px[this.last[i]!] = 0;
    for (let i = 0; i < this.count; i++) {
      const k = this.touched[i]!;
      const a = Math.round(255 * Math.min(1, this.acc[k]!) ** 0.8);
      this.px[k] = ((a << 24) | this.rgb) >>> 0;
      this.acc[k] = 0;
      this.last[i] = k;
    }
    if (this.count || this.lastCount) this.context.putImageData(this.image, 0, 0);
    this.lastCount = this.count;
    this.count = 0;
  }
}

interface World {
  t: number;
  wild: number;
  held: number;
  order: number;
  wx: number;
  wy: number;
  phi: number;
}

type Area = { plan: (sx: number, sy: number) => [number, number]; width: number; height: number };
interface Grains {
  seed(area: Area): void;
  step(dt: number, w: World): void;
  draw(plot: (x: number, y: number, weight: number) => void, w: World): void;
}

const offBoard = (area: Area): [number, number] => {
  for (;;) {
    const p = area.plan(Math.random() * area.width, Math.random() * area.height);
    if (sdBase(p[0], p[1]) > 0.5) return p;
  }
};

function chladniOf(): Grains {
  const N = 22000;
  const x = new Float32Array(N), y = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
  const K = 0.24;
  let area: Area;
  type Mode = [number, number, number, number];
  const modes = (): Mode[] => Array.from({ length: 3 }, () => {
    const a = Math.random() * Math.PI, k = 0.12 + Math.random() * 0.16;
    return [Math.cos(a) * k, Math.sin(a) * k, Math.random() * 6.3, 1 + Math.random() * 2];
  });
  let from = modes(), to = modes(), mix = 0;
  let w0: World;
  const amp = (px: number, py: number) => {
    const w = w0;
    const d = Math.max(0, sdBase(px, py));
    const figure = Math.sin(K * d) * Math.cos(3 * (Math.atan2(py, px) - w.phi));
    const loose = Math.min(1, w.wild + 0.45 * w.held);
    if (loose < 0.01) return figure;
    let chaos = 0;
    for (let i = 0; i < 3; i++) {
      const a = from[i]!, b = to[i]!;
      const qx = px - w.wx * 3, qy = py - w.wy * 3;
      chaos += (1 - mix) * Math.sin(a[0] * qx + a[1] * qy + a[2] + a[3] * w.t) + mix * Math.sin(b[0] * qx + b[1] * qy + b[2] + b[3] * w.t);
    }
    return figure * (1 - loose) + (chaos / 2) * loose;
  };
  return {
    seed(a) {
      area = a;
      for (let i = 0; i < N; i++) { [x[i], y[i]] = offBoard(a); vx[i] = vy[i] = 0; }
    },
    step(dt, w) {
      w0 = w;
      mix += dt / 1.8;
      if (mix >= 1) { from = to; to = modes(); mix = 0; }
      const damp = Math.exp(-5 * dt), e = 0.6;
      for (let i = 0; i < N; i++) {
        const px = x[i]!, py = y[i]!;
        const a0 = amp(px, py), ax = amp(px + e, py), ay = amp(px, py + e);
        const s = a0 * a0;
        const kick = Math.abs(a0) * (420 + 380 * w.order);
        let ux = (vx[i]! + (-(ax * ax - s) / e * 180 + rand() * kick) * dt) * damp;
        let uy = (vy[i]! + (-(ay * ay - s) / e * 180 + rand() * kick) * dt) * damp;
        let nx = px + ux * dt, ny = py + uy * dt;
        const sd = sdBase(nx, ny);
        if (sd < 0.5) { nx -= G[0]! * (sd - 0.5); ny -= G[1]! * (sd - 0.5); const dot = ux * G[0]! + uy * G[1]!; if (dot < 0) { ux -= dot * G[0]!; uy -= dot * G[1]!; } }
        x[i] = nx; y[i] = ny; vx[i] = ux; vy[i] = uy;
        if (Math.random() < dt * 0.015) { [x[i], y[i]] = offBoard(area); vx[i] = vy[i] = 0; }
      }
    },
    draw(plot) {
      for (let i = 0; i < N; i++) plot(x[i]!, y[i]!, 0.38);
    },
  };
}

export function jigStory(root: HTMLElement) {
  const svg = root.querySelector<SVGSVGElement>("svg");
  const plate = root.querySelector<SVGGElement>("[data-plate]");
  const well = root.querySelector<SVGGElement>("[data-well]");
  const template = root.querySelector<SVGSVGElement>("[data-template]");
  const open = root.querySelector<SVGPathElement>('[data-d="open"]');
  const column = root.querySelector<SVGClipPathElement>("[data-column]");
  const clip = root.querySelector<SVGGElement>("[data-clip]");
  const painted = root.querySelector<SVGPathElement>("[data-painted]");
  const glow = root.querySelector<SVGPathElement>("[data-glow]");
  const under = root.querySelector<SVGPathElement>('[data-rim="under"]');
  const over = root.querySelector<SVGPathElement>('[data-rim="over"]');
  const slot = root.querySelector<SVGGElement>("[data-object]");
  const tool = root.querySelector<SVGGElement>("[data-tool]");
  if (!svg || !plate || !well || !template || !open || !column || !clip || !painted || !glow || !under || !over || !slot || !tool) return;
  const around = root.closest("section") ?? document;
  const stage = root.closest<HTMLElement>("[data-step]");
  const levels = [...root.querySelectorAll<SVGGElement>("[data-level]")].map((el) => ({
    el,
    at: JSON.parse(el.dataset.level!) as number[],
    cards: [...around.querySelectorAll<HTMLElement>(`[data-level-for="${el.dataset.name}"]`)],
    lit: 0,
  }));
  const grains = chladniOf();
  tool.style.display = "none";

  let h = -1;
  const raise = (to: number) => {
    if (Math.abs(to - h) < 0.005) return;
    h = to;
    const up = Math.min(1, h / (T * 0.3));
    template.style.opacity = String(up);
    plate.innerHTML = plateSvg(h);
    well.innerHTML = wellSvg(h);
    const rim = ring(h);
    open.setAttribute("d", rim);
    for (const l of levels) l.el.setAttribute("transform", levelMatrix(l.at, h));
    column.innerHTML = columnSvg(h);
    if (h < 1.5) clip.removeAttribute("clip-path");
    else clip.setAttribute("clip-path", "url(#jig-column)");
    glow.setAttribute("d", rim);
    glow.style.opacity = String(0.4 * (h / T) ** 2);
    under.setAttribute("d", rim);
    under.style.display = h < T - 0.01 && h > 0.05 ? "" : "none";
    under.style.opacity = String(up);
    over.setAttribute("d", rim);
    over.style.display = h >= T - 0.01 ? "" : "none";
  };

  const ground = new Dust(root.querySelector<HTMLCanvasElement>("[data-sand]")!, tone("--accent-on-night"));
  const vb = svg.viewBox.baseVal;
  const fit = () => {
    const box = svg.getBoundingClientRect();
    if (!box.width) return false;
    const s = box.width / vb.width;
    const c = ground.canvas.getBoundingClientRect();
    ground.resize(c.width, c.height);
    ground.s = s;
    ground.ox = vb.x - (box.left - c.left) / s;
    ground.oy = vb.y - (box.top - c.top) / s;
    return true;
  };
  const plot = (x: number, y: number, weight: number) =>
    ground.plot(AFFINE.o[0] + x * AFFINE.x[0] + y * AFFINE.y[0] - 4 * AFFINE.z[0], AFFINE.o[1] + x * AFFINE.x[1] + y * AFFINE.y[1] - 4 * AFFINE.z[1], weight);
  const planOf = (sx: number, sy: number): [number, number] => {
    const X = sx / ground.s + ground.ox - AFFINE.o[0] + 4 * AFFINE.z[0];
    const Y = sy / ground.s + ground.oy - AFFINE.o[1] + 4 * AFFINE.z[1];
    const [ax, ay] = AFFINE.x;
    const [bx, by] = AFFINE.y;
    const det = ax * by - bx * ay;
    return [(X * by - bx * Y) / det, (ax * Y - X * ay) / det];
  };

  const O = AFFINE.o;
  const S = (x: number, y: number, z: number) => [O[0] + x * AFFINE.x[0] + y * AFFINE.y[0] + z * AFFINE.z[0], O[1] + x * AFFINE.x[1] + y * AFFINE.y[1] + z * AFFINE.z[1]];
  const f1 = (n: number) => n.toFixed(1);
  let clock = 0;

  type Body = { x: number; y: number; vx: number; vy: number };
  const follow = (b: Body, dt: number, tx: number, ty: number, w: number, zeta: number) => {
    b.vx += (w * w * (tx - b.x) - 2 * zeta * w * b.vx) * dt;
    b.vy += (w * w * (ty - b.y) - 2 * zeta * w * b.vy) * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
  };
  const drift = (spread: number, ph: number) => {
    const t = clock + ph * 9.7;
    return [
      (spread * (Math.sin(0.53 * t + ph) + 0.6 * Math.sin(1.31 * t + 1.2 + ph * 2) + 0.35 * Math.sin(2.9 * t + 0.4))) / 1.95,
      (spread * (Math.sin(0.47 * t + 2.1 + ph * 3) + 0.6 * Math.sin(1.17 * t + 0.3) + 0.35 * Math.sin(3.1 * t + 2.6 + ph))) / 1.95,
    ];
  };
  const outline = (() => {
    const pts = kit.ringOf({ x: -28, y: -28, w: 56, d: 56, r: 12 }, 8);
    const len = [0];
    for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1]!, b = pts[i % pts.length]!; len.push(len[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const L = len[pts.length]!;
    const along = (d: number) => {
      let i = 0;
      while (len[i + 1]! < d) i++;
      const a = pts[i]!, b = pts[(i + 1) % pts.length]!, f = (d - len[i]!) / (len[i + 1]! - len[i]! || 1);
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    };
    return { L, along };
  })();
  const corners = (c: number) => LEVELS.map((l) => [l.at[0] * c, l.at[1] * c]);
  const nearCorner = (x: number, y: number, c: number) => LEVELS.map((l) => Math.min(1, Math.max(0, (8 - Math.hypot(x - l.at[0] * c, y - l.at[1] * c)) / 4)));

  let leg = { from: [0, 0], to: [0, 0], t: 0, dur: 1 }, at = 0, ordered = false;
  const legTo = (b: Body, i: number, pts: number[][]) => {
    at = i;
    const to = pts[i]!;
    leg = { from: [b.x, b.y], to, t: 0, dur: Math.max(0.6, Math.hypot(to[0]! - b.x, to[1]! - b.y) / 24) };
  };
  const nextFrom = (x: number, y: number) => {
    if (Math.hypot(x, y) < 2) return 0;
    const a = Math.atan2(y, x);
    let best = 0, gap = 9;
    LEVELS.forEach((l, i) => { let g = Math.atan2(l.at[1], l.at[0]) - a; while (g <= 0.05) g += Math.PI * 2; if (g < gap) { gap = g; best = i; } });
    return best;
  };
  let hover: readonly number[] | null = null;
  for (const l of levels)
    for (const c of l.cards) {
      const hold = () => { hover = l.at; };
      const free = () => { if (hover === l.at) hover = null; };
      c.addEventListener("pointerenter", hold);
      c.addEventListener("pointerleave", free);
      c.addEventListener("focusin", hold);
      c.addEventListener("focusout", free);
    }

  const dots = Object.fromEntries([...root.querySelectorAll<HTMLCanvasElement>("[data-dots]")].map((c) => [c.dataset.dots!, c.getContext("2d")!])) as Record<"board" | "well", CanvasRenderingContext2D>;
  const inkCss = getComputedStyle(document.documentElement).getPropertyValue("--accent-on-night").trim();
  type Dot = Body & { hx: number; hy: number; ph: number; inside: boolean; edge?: number[]; disc: number[] };
  const grid: Dot[] = [];
  for (let gx = -60; gx <= 60; gx += 6)
    for (let gy = -60; gy <= 60; gy += 6) if (Math.abs(gx) > 30 || Math.abs(gy) > 30) grid.push({ x: gx, y: gy, vx: 0, vy: 0, hx: gx, hy: gy, ph: Math.random() * 6, inside: false, disc: [0, 0] });
  for (let i = 0; i < 96; i++) {
    const hx = rand() * 26, hy = rand() * 26;
    const a = Math.random() * Math.PI * 2, r = R * 0.95 * Math.sqrt(Math.random());
    grid.push({ x: hx, y: hy, vx: 0, vy: 0, hx, hy, ph: Math.random() * 6, inside: true, disc: [Math.cos(a) * r, Math.sin(a) * r] });
  }
  const washer = { x: -REACH, y: -REACH, vx: 0, vy: 0 };
  let was = [washer.x, washer.y];
  let spin = 0;
  const sparkles = tool.querySelector(".icon")?.innerHTML ?? "";
  {
    const n = Math.round(outline.L / 2.4);
    const slots = Array.from({ length: n }, (_, i) => outline.along((i / n) * outline.L));
    const near = grid.filter((d) => !d.inside).sort((a, b) => Math.abs(sdBox(a.hx, a.hy, 28, 12)) - Math.abs(sdBox(b.hx, b.hy, 28, 12))).slice(0, n);
    const angle = (x: number, y: number) => Math.atan2(y, x);
    near.sort((a, b) => angle(a.hx, a.hy) - angle(b.hx, b.hy));
    slots.sort((a, b) => angle(a[0]!, a[1]!) - angle(b[0]!, b[1]!));
    near.forEach((d, i) => { d.edge = slots[i]; });
  }
  let gather = 0, solid = 0;
  const SEEN = (() => {
    const [ax, ay] = AFFINE.x, [bx, by] = AFFINE.y, [cx, cy] = AFFINE.z;
    const det = ax * by - bx * ay;
    return [(-cx * by + bx * cy) / det, (-ax * cy + cx * ay) / det];
  })();
  const step = (dt: number, e: number, k: number, u: number) => {
    gather = Math.min(1, Math.max(0, u / 0.3));
    solid = Math.min(1, Math.max(0, (u - 0.3) / 0.15));
    const form = calm(Math.min(1, Math.max(0, (k - 0.05) / 0.45)));
    const grow = calm(Math.min(1, Math.max(0, (k - 0.4) / 0.35)));
    if (grow >= 1 && hover) {
      ordered = false;
      follow(washer, dt, hover[0]! * REACH, hover[1]! * REACH, 10, 1);
    } else if (grow >= 1) {
      if (!ordered) { ordered = true; legTo(washer, nextFrom(washer.x, washer.y), corners(REACH)); }
      leg.t += dt;
      const q = calm(leg.t / leg.dur);
      follow(washer, dt, leg.from[0]! + (leg.to[0]! - leg.from[0]!) * q, leg.from[1]! + (leg.to[1]! - leg.from[1]!) * q, 12, 1);
      if (leg.t >= leg.dur + 0.4) legTo(washer, (at + 1) % 4, corners(REACH));
    } else {
      ordered = false;
      follow(washer, dt, -REACH, -REACH, 6, 1);
    }
    {
      const n = Math.hypot(washer.x, washer.y);
      if (n > 1) spin += ((washer.x - was[0]!) * (washer.y / n) - (washer.y - was[1]!) * (washer.x / n)) / R;
      was = [washer.x, washer.y];
    }
    const box = svg.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio);
    for (const c of Object.values(dots)) {
      const w = Math.round(box.width * dpr), hh = Math.round(box.height * dpr);
      if (c.canvas.width !== w || c.canvas.height !== hh) { c.canvas.width = w; c.canvas.height = hh; }
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, w, hh);
      c.setTransform((box.width / vb.width) * dpr, 0, 0, (box.height / vb.height) * dpr, -vb.x * (box.width / vb.width) * dpr, -vb.y * (box.height / vb.height) * dpr);
      c.fillStyle = inkCss;
    }
    const hgt = Math.max(0, h);
    for (const d of grid) {
      const [nx, ny] = drift(3.2, d.ph);
      let tx = d.hx + nx!, ty = d.hy + ny!;
      if (d.edge) { const g = calm(gather); tx += (d.edge[0]! - tx) * g; ty += (d.edge[1]! - ty) * g; }
      if (d.inside) {
        if (e > 0.3) {
          const [ix, iy] = drift(13, d.ph * 3);
          tx = ix!; ty = iy!;
        }
        if (form > 0) { tx += (washer.x + d.disc[0]! - tx) * form; ty += (washer.y + d.disc[1]! - ty) * form; }
      }
      follow(d, dt, tx, ty, d.inside && form > 0 ? 7 : 4, 0.85);
      if (d.inside && e > 0.5) { d.x = Math.max(-27, Math.min(27, d.x)); d.y = Math.max(-27, Math.min(27, d.y)); }
      const inOpen = Math.abs(d.x) < 28 && Math.abs(d.y) < 28 && sdBox(d.x, d.y, 28, 12) < 0;
      const onPlate = !inOpen && sdBox(d.x, d.y, 48, 4) < 0;
      if (onPlate && hgt > 0.5) continue;
      if (inOpen && hgt > 0.5 && sdBox(d.x + SEEN[0]! * hgt, d.y + SEEN[1]! * hgt, 28, 12) > -0.6) continue;
      const layer = inOpen && hgt > 0.5 ? dots.well : dots.board;
      const [px, py] = S(d.x, d.y, 0);
      layer.globalAlpha = d.edge ? (0.3 + 0.7 * gather) * (1 - solid) : d.inside ? (0.5 + 0.5 * form) * (1 - grow) : 0.28 + 0.2 * (1 - e);
      if (layer.globalAlpha < 0.01) continue;
      const r = d.edge ? 0.75 + 0.45 * gather : 0.75 + 0.2 * form;
      layer.fillRect(px! - r, py! - r * 0.6, r * 2, r * 1.2);
    }
    if (grow > 0.01) {
      const H = T * grow;
      const c = kit.cylinder(0, 0, R, 0, H, P, 40);
      const [dx, dy] = S(washer.x, washer.y, 0);
      slot.innerHTML = `<g class="solid tool" style="opacity:${Math.min(1, grow * 2.5).toFixed(2)}" transform="translate(${f1(dx! - O[0])} ${f1(dy! - O[1])})">`
        + `<path class="round" d="${c.fill}" fill="url(#jig-round)"/><path class="top" d="${c.top}" fill="url(#jig-part)"/><path class="edge" d="${c.outline}"/><path class="crease" d="${c.crease}"/>`
        + `<g class="icon" style="opacity:${Math.max(0, (grow - 0.7) / 0.3).toFixed(2)}" transform="${iconMatrix({ at: [0, 0, H], size: R * 2, icon: "sparkles" })} rotate(${f1((spin * 180) / Math.PI)} 12 12)">${sparkles}</g></g>`;
    } else slot.innerHTML = "";
    const lit = grow >= 1 ? nearCorner(washer.x, washer.y, REACH) : [0, 0, 0, 0];
    return { lit, wx: washer.x, wy: washer.y };
  };

  const world: World = { t: 0, wild: 0, held: 0, order: 0, wx: 0, wy: 0, phi: 0 };
  const render = () => {
    grains.draw(plot, world);
    ground.put();
  };

  if (reducedMotion.matches) {
    raise(T);
    for (let i = 0; i < 240; i++) step(1 / 30, 1, 1, 1);
    washer.x = washer.y = -REACH;
    washer.vx = washer.vy = 0;
    step(0, 1, 1, 1);
    for (const l of levels) l.el.style.setProperty("--lit", l.at[0] === -1 && l.at[1] === -1 ? "1" : "0");
    slot.style.setProperty("--lit", "1");
    const settle = () => {
      if (!fit()) return;
      grains.seed({ plan: planOf, width: ground.width, height: ground.height });
      Object.assign(world, { order: 1, wx: washer.x, wy: washer.y, phi: Math.atan2(washer.y, washer.x) });
      for (let i = 0; i < 150; i++) { world.t += 1 / 30; grains.step(1 / 30, world); }
      render();
      root.classList.add("is-live");
    };
    void document.fonts.ready.then(settle);
    return;
  }

  const turn = root.closest<HTMLElement>("[data-turn]");
  let u = 0;
  let k = 0;
  let washerLit = 0;
  const smooth = (v: number, to: number, dt: number, rate: number) => v + (to - v) * Math.min(1, dt * rate);

  const tick = (dt: number) => {
    clock += dt;
    let rise = 1;
    if (turn) {
      const box = turn.getBoundingClientRect();
      const p = (innerHeight / 2 - box.top) / box.height;
      rise = Math.min(1, Math.max(0, (p - 0.12) / 0.28));
    }
    u = smooth(u, rise, dt, 2.5);
    k = smooth(k, (stage?.dataset.step ?? "hypha") === "hypha" ? 1 : 0, dt, 0.8);
    const e = ease(Math.min(1, Math.max(0, (u - 0.45) / 0.55)));
    raise(T * e);
    const out = step(dt, e, k, u);
    painted.style.opacity = String(solid * (1 - Math.min(1, h / (T * 0.3))));

    const lit = h >= T * 0.9;
    levels.forEach((l, i) => {
      const want = lit ? out.lit[i]! : 0;
      l.lit += (want - l.lit) * Math.min(1, dt * (want > l.lit ? 10 : 1.4));
      l.el.style.setProperty("--lit", l.lit.toFixed(3));
    });
    const touch = lit ? Math.max(...out.lit) : 0;
    washerLit += (touch - washerLit) * Math.min(1, dt * (touch > washerLit ? 10 : 5));
    slot.style.setProperty("--lit", washerLit.toFixed(3));

    world.t += dt;
    world.wild = (1 - e) * (1 - k);
    world.held = e * (1 - k);
    world.order = k;
    world.wx = out.wx; world.wy = out.wy;
    if (Math.hypot(out.wx, out.wy) > 2) {
      let d = Math.atan2(out.wy, out.wx) - world.phi;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      world.phi += d * Math.min(1, dt * (k > 0.5 ? 2.5 : 12));
    }
    grains.step(dt, world);
    render();
  };

  const start = () => {
    if (!fit()) return;
    grains.seed({ plan: planOf, width: ground.width, height: ground.height });
    tick(0);
    root.classList.add("is-live");
  };
  void document.fonts.ready.then(start);
  let pending = 0;
  new ResizeObserver(() => {
    clearTimeout(pending);
    pending = window.setTimeout(() => { if (fit()) render(); }, 150);
  }).observe(root);
  whileVisible(root, tick);
}
