import { EASE, SHARE, marginAt, onceVisible, onScreen, reducedMotion } from "./motion";

const RISE = { duration: 420, easing: EASE.rise };
const STEP = 35;

export function riseNumbers() {
  if (reducedMotion.matches) return;
  for (const figure of document.querySelectorAll<HTMLElement>("[data-rise]")) {
    if (onScreen(figure)) continue;
    const text = figure.textContent?.trim() ?? "";
    if (!text) continue;
    const spoken = document.createElement("span");
    spoken.className = "sr-only";
    spoken.textContent = text;
    const shown = document.createElement("span");
    shown.className = "k-rise";
    shown.setAttribute("aria-hidden", "true");
    const spans = Array.from(text, (ch) => {
      const span = document.createElement("span");
      span.textContent = ch;
      return span;
    });
    shown.append(...spans);
    figure.replaceChildren(spoken, shown);
    const rises = spans.map((span, i) => {
      const rise = span.animate([{ transform: "translateY(100%)" }, { transform: "none" }], { ...RISE, delay: i * STEP, fill: "backwards" });
      rise.pause();
      return rise;
    });
    onceVisible(figure, () => rises.forEach((rise) => rise.play()), { rootMargin: marginAt(SHARE) });
  }
}
