import { EASE, SHARE, marginAt, onScreen, reducedMotion } from "./motion";

const LINE = { duration: 500, easing: EASE.glide };
const FADE = { duration: 400, easing: EASE.fade };
const DRAW = { duration: 450, easing: EASE.draw };
const GLINT = { duration: 700, easing: "ease-in-out" };
const BEAT = { line: 60, item: 60, draw: 30, glint: 150 };
/* The wait before a lede after its heading, or a card's words after its drawing. */
const AFTER = 120;
/* `turn` is site.css's 450ms transition on [data-winning] and [data-ruling]. */
const WIN = { row: 60, side: 40, wait: 150, turn: 450 };
const STEP = { beat: 200, words: 60, reach: 100, grow: 220 };
const SLIDE: Keyframe[] = [{ transform: "translateY(125%)" }, { transform: "none" }];
const APPEAR: Keyframe[] = [{ opacity: 0 }, { opacity: 1 }];
const STROKE: Keyframe[] = [{ strokeDasharray: "0 1" }, { strokeDasharray: "1 0" }];

const held = (element: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
  const motion = element.animate(keyframes, { ...options, fill: "backwards" });
  motion.pause();
  return motion;
};

const begin = (motion: Animation, delay: number) => {
  motion.effect?.updateTiming({ delay });
  motion.play();
};

/* Sets `flag`, which gives site.css's transitions, lifts `bare` the frame
   after so they run, and clears `flag` once they are over. */
function decorate(element: HTMLElement, flag: string, bare: string[], done?: () => void) {
  element.setAttribute(flag, "");
  requestAnimationFrame(() => bare.forEach((name) => element.removeAttribute(name)));
  setTimeout(() => {
    element.removeAttribute(flag);
    done?.();
  }, WIN.turn + 100);
}

const inline = (node: Node) =>
  node.nodeType === Node.TEXT_NODE || (node instanceof Element && getComputedStyle(node).display.startsWith("inline"));
const flowing = (element: Element) => [...element.childNodes].every(inline);

/* A lede's runs of inline content, a loose text node wrapped as its own
   block; null where it holds anything else. */
function paragraphs(lede: HTMLElement): HTMLElement[] | null {
  if (flowing(lede)) return [lede];
  const found: HTMLElement[] = [];
  for (const node of [...lede.childNodes]) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!node.textContent?.trim()) continue;
      const run = document.createElement("span");
      run.className = "block";
      node.replaceWith(run);
      run.append(node);
      found.push(run);
    } else if (node instanceof HTMLElement && flowing(node)) found.push(node);
    else return null;
  }
  return found;
}

/* Wraps a paragraph's lines as they fall now, each in a `k-line` mask. */
function setLines(paragraph: HTMLElement) {
  const original = [...paragraph.childNodes];
  const pieces = original.flatMap((node): Element[] => {
    if (node instanceof Element) return [node];
    return (node.textContent ?? "").split(/(?<=\s)/).filter(Boolean).map((word) => {
      const span = document.createElement("span");
      span.textContent = word;
      return span;
    });
  });
  paragraph.replaceChildren(...pieces);
  const rows: Element[][] = [];
  let top = NaN;
  for (const piece of pieces) {
    const at = piece.getBoundingClientRect().top;
    if (!(Math.abs(at - top) < 4)) rows.push([]);
    top = at;
    rows[rows.length - 1]!.push(piece);
  }
  const inners = rows.map((row) => {
    const inner = document.createElement("span");
    inner.className = "k-line-in whitespace-nowrap";
    inner.append(...row);
    return inner;
  });
  paragraph.replaceChildren(
    ...inners.map((inner) => {
      const line = document.createElement("span");
      line.className = "k-line";
      line.append(inner);
      return line;
    }),
  );
  return { inners, restore: () => paragraph.replaceChildren(...original) };
}

function rowsOf(block: HTMLElement) {
  const parts = block.matches("h1, h2") ? [...block.querySelectorAll<HTMLElement>(".k-line > .k-line-in")] : paragraphs(block);
  if (!parts) return null;
  const set = parts.map(setLines);
  return { rows: set.flatMap((s) => s.inners), restore: () => set.forEach((s) => s.restore()) };
}

function rise(block: HTMLElement, delay: number) {
  const split = rowsOf(block);
  if (!split) {
    block.animate(APPEAR, { ...FADE, delay, fill: "backwards" });
    return delay;
  }
  const slides = split.rows.map((row, i) => row.animate(SLIDE, { ...LINE, delay: delay + i * BEAT.line, fill: "backwards" }));
  Promise.all(slides.map((s) => s.finished)).then(split.restore, () => {});
  return delay + (split.rows.length - 1) * BEAT.line;
}

function drawIcon(svg: SVGSVGElement) {
  const strokes = [...svg.querySelectorAll<SVGGeometryElement>("path, line, polyline, polygon, circle, rect, ellipse")];
  for (const s of strokes) s.setAttribute("pathLength", "1");
  const motions = strokes.map((s) => held(s, STROKE, DRAW));
  return (delay: number) => motions.forEach((m, i) => begin(m, delay + i * BEAT.draw));
}

function drawIcons(card: Element) {
  const plays = [...card.querySelectorAll<SVGSVGElement>("[data-arrive-draw] svg")].map(drawIcon);
  return (delay: number) => plays.forEach((play) => play(delay));
}

/* A gold ring drawn clockwise from the top over a badge's plain edge. */
function drawRing(badge: HTMLElement) {
  if (getComputedStyle(badge).position === "static") badge.style.position = "relative";
  const size = badge.offsetWidth;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
  svg.style.cssText = `position:absolute;inset:-1px;width:${size}px;height:${size}px;overflow:visible;pointer-events:none`;
  const circle = document.createElementNS(ns, "circle");
  for (const [k, v] of Object.entries({ cx: size / 2, cy: size / 2, r: size / 2 - 0.5, fill: "none", "stroke-width": 1, pathLength: 1, transform: `rotate(-90 ${size / 2} ${size / 2})` }))
    circle.setAttribute(k, String(v));
  circle.style.stroke = "var(--accent-on-night)";
  svg.append(circle);
  badge.append(svg);
  circle.animate(STROKE, { duration: WIN.turn, easing: EASE.draw, fill: "forwards" });
  return svg;
}

/* Left before right where two stand side by side in their own columns,
   even when one stands higher; else top to bottom. */
const reading = (a: Element, b: Element) => {
  const [p, q] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
  const columns = p.right <= q.left || q.right <= p.left;
  const beside = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > Math.min(p.height, q.height) / 2;
  return columns && beside ? p.left - q.left : p.top - q.top;
};

/* Visible, and off screen as the page opens: only that arrives. */
const shown = (element: Element) => (element.checkVisibility?.({ visibilityProperty: true }) ?? true) && !onScreen(element);

const together = (element: Element) => element.getAttribute("data-arrive-together");

function arrive(group: HTMLElement, heading: HTMLElement | null, items: HTMLElement[]) {
  const waiting = new Map<Element, (delay: number) => number>();
  if (heading && shown(heading)) {
    const still = heading.hasAttribute("data-arrive-still");
    const veil = still ? null : held(heading, APPEAR, { duration: 1 });
    waiting.set(heading, (delay) => {
      if (!veil) return delay;
      /* Split only now: the rows must be those it wraps to as it rises. */
      veil.cancel();
      return rise(heading, delay) + AFTER;
    });
  }
  const standing = new Set(items.filter((i) => together(i) && onScreen(i)).map(together));
  for (const item of items) {
    if (standing.has(together(item))) continue;
    /* Watched by its drawing (`data-arrive-box`), which may be the only part with a box. */
    if (item.hasAttribute("data-arrive-parts")) {
      const box = item.querySelector<HTMLElement>("[data-arrive-box]") ?? item;
      if (!shown(box)) continue;
      const parts = [...item.children].map((c) => ({ fade: held(c, APPEAR, FADE), after: c.matches(".words") ? AFTER : 0 }));
      waiting.set(box, (delay) => {
        for (const { fade, after } of parts) begin(fade, delay + after);
        return delay + BEAT.item;
      });
      continue;
    }
    if (!shown(item)) continue;
    if (item.hasAttribute("data-arrive-win")) {
      item.setAttribute("data-even", "");
      item.setAttribute("data-bare", "");
      const parts = [...item.children].map((panel) =>
        [panel.querySelector(".k-panel-head"), ...panel.querySelectorAll(".k-compare-row"), panel.querySelector(".k-panel-foot")]
          .filter((part): part is Element => !!part)
          .map((part) => {
            if (!part.children.length) return [held(part, APPEAR, FADE)];
            /* The mask's foot sits under the part's padding, so nothing
               of its words shows before they rise. */
            const edge = `inset(0 -1em ${getComputedStyle(part).paddingBottom} -1em)`;
            return [
              held(part, [{ clipPath: edge }, { clipPath: edge }], LINE),
              held(part, [{ borderTopColor: "transparent" }, {}], FADE),
              ...[...part.children].map((cell) => held(cell, SLIDE, LINE)),
            ];
          }),
      );
      const count = Math.max(0, ...parts.map((side) => side.length));
      waiting.set(item, (delay) => {
        parts.forEach((side, s) => side.forEach((motions, k) => motions.forEach((m) => begin(m, delay + k * WIN.row + s * WIN.side))));
        setTimeout(() => decorate(item, "data-winning", ["data-even", "data-bare"]), delay + Math.max(0, count - 1) * WIN.row + WIN.side + WIN.wait);
        return delay + BEAT.item;
      });
      continue;
    }
    if (item.hasAttribute("data-arrive-set")) {
      const panel = item.closest<HTMLElement>(".k-panel");
      panel?.setAttribute("data-bare", "");
      const head = panel?.querySelector<HTMLElement>(":scope > .k-panel-head");
      const parts = [...(head ? [head] : []), ...[...item.children].filter(shown)].map((part) => held(part, APPEAR, FADE));
      waiting.set(item, (delay) => {
        parts.forEach((fade, i) => begin(fade, delay + i * BEAT.item));
        if (panel) setTimeout(() => decorate(panel, "data-ruling", ["data-bare"]), delay + (parts.length - 1) * BEAT.item + WIN.wait);
        return delay + parts.length * BEAT.item;
      });
      continue;
    }
    if (item.hasAttribute("data-arrive-steps")) {
      item.setAttribute("data-bare", "");
      const steps = [...item.children].map((li) => {
        const badge = li.querySelector<HTMLElement>(".k-badge");
        const icon = badge?.querySelector("svg");
        const words = li.querySelector<HTMLElement>(":scope > div");
        const line = li.querySelector<HTMLElement>(":scope > span[aria-hidden]");
        return {
          badge: badge && held(badge, APPEAR, { ...FADE, duration: 300 }),
          icon: icon && drawIcon(icon),
          words: words && held(words, APPEAR, FADE),
          line: line && held(line, [{ transform: "scaleY(0)", transformOrigin: "top" }, { transform: "none", transformOrigin: "top" }], { duration: STEP.grow, easing: EASE.draw }),
        };
      });
      waiting.set(item, (delay) => {
        steps.forEach((st, i) => {
          const at = delay + i * STEP.beat;
          if (st.badge) begin(st.badge, at);
          if (st.words) begin(st.words, at + STEP.words);
          if (st.line) begin(st.line, at + STEP.reach);
          st.icon?.(at + 30);
        });
        setTimeout(() => {
          const gold = item.querySelector<HTMLElement>(".k-badge-gold");
          const ring = gold && drawRing(gold);
          /* The ring goes once the badge's own edge has eased to gold under it. */
          decorate(item, "data-ruling", ["data-bare"], () => {
            if (!gold || !ring) return;
            gold.addEventListener("transitionend", () => ring.remove(), { once: true });
            setTimeout(() => ring.remove(), 600);
          });
        }, delay + steps.length * STEP.beat + 100);
        return delay + BEAT.item;
      });
      continue;
    }
    if (item.hasAttribute("data-arrive-grid")) {
      item.setAttribute("data-bare", "");
      const fades = [...item.children].filter((c) => !c.hasAttribute("aria-hidden") && shown(c)).map((card) => held(card, APPEAR, FADE));
      waiting.set(item, (delay) => {
        fades.forEach((m, i) => begin(m, delay + i * BEAT.item));
        const last = delay + Math.max(0, fades.length - 1) * BEAT.item;
        setTimeout(() => decorate(item, "data-ruling", ["data-bare"]), last + WIN.wait);
        return last + BEAT.item;
      });
      continue;
    }
    if (item.hasAttribute("data-arrive-glint")) {
      if (getComputedStyle(item).borderTopColor === "rgba(0, 0, 0, 0)") continue;
      const light = held(item, [{ borderColor: "transparent" }, { borderColor: "color-mix(in oklab, currentColor 40%, transparent)", offset: 0.4 }, {}], GLINT);
      waiting.set(item, (delay) => {
        begin(light, delay);
        return delay + BEAT.glint;
      });
      continue;
    }
    const veil = held(item, APPEAR, FADE);
    const draw = drawIcons(item);
    waiting.set(item, (delay) => {
      begin(veil, delay);
      draw(delay + 60);
      return delay + BEAT.item;
    });
  }
  if (!waiting.size) return;
  /* The whole group arrives, in reading order, once it comes into view from either side. */
  const watch = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      watch.disconnect();
      let delay = 0;
      for (const target of [...waiting.keys()].sort(reading)) delay = waiting.get(target)!(delay);
      waiting.clear();
    },
    { rootMargin: marginAt(SHARE) },
  );
  watch.observe(group);
}

export async function arriveOnView() {
  if (reducedMotion.matches) return;
  const ready = document.fonts.status === "loaded";
  for (const group of document.querySelectorAll<HTMLElement>("[data-arrive]")) {
    const heading = group.querySelector<HTMLElement>("h2");
    const items = [...group.querySelectorAll<HTMLElement>("h2 + .t-lede, [data-arrive-item]")];
    if (ready) arrive(group, heading, items);
    else {
      /* A lede's lines are known only once the fonts are in: until then all wait veiled. */
      const veils = [heading, ...items].filter((e): e is HTMLElement => !!e).map((e) => held(e, APPEAR, { duration: 1 }));
      document.fonts.ready.then(() => {
        veils.forEach((v) => v.cancel());
        arrive(group, heading, items);
      });
    }
  }
}

export function riseHero() {
  if (reducedMotion.matches) return;
  const blocks = [...document.querySelectorAll<HTMLElement>("[data-hero]")];
  const veils = blocks.map((block) => held(block, APPEAR, { duration: 1 }));
  document.fonts.ready.then(() => {
    veils.forEach((v) => v.cancel());
    blocks.reduce((delay, block) => rise(block, delay) + AFTER, 0);
  });
}
