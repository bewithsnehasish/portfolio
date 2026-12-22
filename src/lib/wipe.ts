// Swaps what is on screen with an animated wipe (the browser's View Transitions).
// Older browsers and visitors who ask for less motion just get the change.
export function wipe(
  change: () => void,
  frames: Keyframe[] | PropertyIndexedKeyframes,
  options: KeyframeAnimationOptions,
  kind = "",
) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !document.startViewTransition) return change();

  const root = document.documentElement;
  root.dataset.wiping = kind; // no colour fades inside the wipe
  const transition = document.startViewTransition(change);
  transition.ready.then(
    () => root.animate(frames, { fill: "both", ...options }),
    () => {},
  );
  transition.finished.finally(() => delete root.dataset.wiping);
}
