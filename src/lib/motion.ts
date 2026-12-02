/* glide and state are site.css's --ease-glide and --ease-state. */
export const EASE = {
  glide: "cubic-bezier(0.16, 1, 0.3, 1)",
  state: "cubic-bezier(0.4, 0, 0.2, 1)",
  fade: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
  draw: "cubic-bezier(0.65, 0, 0.35, 1)",
  rise: "cubic-bezier(0.25, 1, 0.5, 1)",
};

/* How far down the screen a figure starts arriving as it is scrolled to. */
export const SHARE = 0.85;

export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

export function onVisible(element: Element, seen: (visible: boolean) => void) {
  new IntersectionObserver((entries) => seen(entries.at(-1)?.isIntersecting ?? false)).observe(element);
}

export function onceVisible(element: Element, run: () => void, options?: IntersectionObserverInit) {
  const watch = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    watch.disconnect();
    run();
  }, options);
  watch.observe(element);
}

/* Steps at most a thirtieth of a second, so a stalled frame is not a
   jump. A step that returns false rests the clock until `play`. */
export function whileVisible(element: Element, step: (seconds: number) => boolean | void) {
  let visible = false;
  let frame = 0;
  let last = 0;
  const tick = (now: number) => {
    frame = 0;
    if (!visible || document.hidden) return;
    /* A frame's time can precede the start of play: never step back. */
    const seconds = Math.min(1 / 30, Math.max(0, (now - last) / 1000));
    last = now;
    if (step(seconds) !== false) frame = requestAnimationFrame(tick);
  };
  const play = () => {
    if (frame || !visible || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  onVisible(element, (on) => {
    visible = on;
    play();
  });
  document.addEventListener("visibilitychange", play);
  return { play };
}

export function onScroll(run: () => void) {
  let frame = 0;
  const soon = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      run();
    });
  };
  addEventListener("scroll", soon, { passive: true });
  addEventListener("resize", soon);
  run();
  return soon;
}

export const onScreen = (element: Element) => {
  const box = element.getBoundingClientRect();
  return box.bottom > 0 && box.top < innerHeight;
};
export const marginAt = (share: number) => `0px 0px -${Math.round((1 - share) * 100)}% 0px`;

/* The strokes of an icon that draws (m-write, m-trace) or sets (m-stack,
   m-trace) as it acts: each measured as one, or numbered in turn. */
export function numberStrokes(root: ParentNode) {
  for (const icon of root.querySelectorAll<Element>(".m-write, .m-trace, .m-stack"))
    icon.querySelectorAll<SVGGeometryElement>("path, line, rect, circle, polyline").forEach((stroke, i) => {
      if (!icon.classList.contains("m-stack")) stroke.setAttribute("pathLength", "1");
      if (!icon.classList.contains("m-write")) stroke.style.setProperty("--i", String(i));
    });
}
