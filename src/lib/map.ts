import { EASE, SHARE, marginAt, onceVisible, onScreen, reducedMotion } from "./motion";

const STEP = 80;
const FADE = { duration: 400, easing: EASE.fade, fill: "backwards" as const };
const SLIDE = { duration: 500, easing: EASE.glide, fill: "backwards" as const };

const centre = (e: Element) => {
  const r = e.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2] as const;
};

export function assembleMaps() {
  if (reducedMotion.matches) return;
  for (const map of document.querySelectorAll<HTMLElement>(".k-map")) {
    if (onScreen(map)) continue;
    const cards = [...map.querySelectorAll<HTMLElement>(":scope > .k-panel")];
    const relations = [...map.querySelectorAll<HTMLElement>(".k-relation")];
    map.setAttribute("data-veiled", "");
    onceVisible(
      map,
      () => {
        const read = [...cards].sort((a, b) => {
          const [p, q] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
          return Math.abs(p.top - q.top) > 8 ? p.top - q.top : p.left - q.left;
        });
        const at = new Map(read.map((card, i) => [card, i * STEP]));
        for (const [card, delay] of at) {
          card.animate([{ opacity: 0 }, { opacity: 1 }], { ...FADE, delay });
          for (const line of card.querySelectorAll(".k-line-in"))
            line.animate([{ transform: "translateY(125%)" }, { transform: "none" }], { ...SLIDE, delay: delay + 60 });
        }
        /* A relation joins the two cards nearest it. */
        for (const relation of relations) {
          const [x, y] = centre(relation);
          const ends = [...cards]
            .sort((a, b) => Math.hypot(centre(a)[0] - x, centre(a)[1] - y) - Math.hypot(centre(b)[0] - x, centre(b)[1] - y))
            .slice(0, 2);
          const delay = Math.max(...ends.map((c) => at.get(c)!)) + STEP;
          relation.animate([{ opacity: 0 }, { opacity: 1 }], { ...FADE, delay });
        }
        map.removeAttribute("data-veiled");
      },
      { rootMargin: marginAt(SHARE) },
    );
  }
}
