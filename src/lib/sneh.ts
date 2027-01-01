// Tells mini Sneh that something happened on the page, so he can react to it.
// Nobody has to be listening.
export type News = "copied" | "light" | "dark" | "sound" | "quiet" | "back";

export function tellSneh(news: News) {
  window.dispatchEvent(new CustomEvent<News>("sneh", { detail: news }));
}
