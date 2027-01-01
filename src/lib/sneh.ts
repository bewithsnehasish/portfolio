// Tells mini Sneh that something happened on the page, so he can react to it.
// Nobody has to be listening.
export type News = "copied" | "light" | "dark" | "sound" | "quiet" | "back";

// What the footer's journey and mini Sneh need to know about each other: the train
// waits while he is being carried or thrown, and he can land on the roofs it passes.
type Shelf = { left: number; right: number; y: number }; // on the page, in pixels
export const journey = { waitUntil: 0, roofs: (): Shelf[] => [] };

export function tellSneh(news: News) {
  window.dispatchEvent(new CustomEvent<News>("sneh", { detail: news }));
}
