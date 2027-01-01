const ROW_STAGES: { target: string; delay: number; duration: number; from: Keyframe; to: Keyframe }[] = [
  { target: "rule", delay: 0, duration: 280, from: { transform: "scaleX(0)" }, to: { transform: "scaleX(1)" } },
  { target: "meta", delay: 20, duration: 250, from: { opacity: 0, translate: "0 8px" }, to: { opacity: 1, translate: "0 0" } },
  { target: "heading", delay: 35, duration: 300, from: { opacity: 0, transform: "translateY(70%)" }, to: { opacity: 1, transform: "translateY(0)" } },
  { target: "summary", delay: 55, duration: 260, from: { opacity: 0, translate: "0 8px" }, to: { opacity: 1, translate: "0 0" } },
  { target: "tags", delay: 75, duration: 250, from: { opacity: 0, translate: "0 6px" }, to: { opacity: 1, translate: "0 0" } },
  { target: "cover", delay: 35, duration: 300, from: { opacity: 0, transform: "translateY(8px)" }, to: { opacity: 1, transform: "translateY(0)" } },
];

/** Shared article choreography for entering the archive and updating its results. */
export function createPostReveal(scope: HTMLElement) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const easing = getComputedStyle(scope).getPropertyValue("--ease-out").trim();
  const animations: Animation[] = [];
  const reveal = (element: HTMLElement, from: Keyframe, to: Keyframe, delay: number, duration: number) => {
    if (reduce.matches) return;
    const animation = element.animate([from, to], { delay, duration, easing, fill: "both" });
    // Give styles back to CSS so the row's hover remains independent.
    animation.addEventListener("finish", () => animation.cancel(), { once: true });
    animations.push(animation);
  };
  const revealRows = (list: HTMLElement, delay = 0) => {
    if (reduce.matches) return 0;
    const rows = list.querySelectorAll<HTMLElement>("[data-notes-trigger='row']");
    const stagger = 50;
    rows.forEach((row, index) => {
      ROW_STAGES.forEach(stage => {
        row.querySelectorAll<HTMLElement>(`[data-notes-reveal='${stage.target}']`).forEach(element => {
          // Individual translate composes with the horizontal hover transform.
          reveal(element, stage.from, stage.to, delay + index * stagger + stage.delay, stage.duration);
        });
      });
    });
    return delay + rows.length * stagger;
  };
  const finish = () => animations.forEach(animation => animation.cancel());
  const onPreference = () => { if (reduce.matches) finish(); };
  document.addEventListener("keydown", finish, { once: true });
  scope.addEventListener("pointerdown", finish, { once: true, capture: true });
  scope.addEventListener("focusin", finish, { once: true });
  window.addEventListener("wheel", finish, { once: true, passive: true });
  window.addEventListener("pagehide", finish, { once: true });
  reduce.addEventListener("change", onPreference);

  return {
    reveal,
    revealRows,
    dispose() {
      finish();
      document.removeEventListener("keydown", finish);
      scope.removeEventListener("pointerdown", finish, true);
      scope.removeEventListener("focusin", finish);
      window.removeEventListener("wheel", finish);
      window.removeEventListener("pagehide", finish);
      reduce.removeEventListener("change", onPreference);
    },
  };
}
