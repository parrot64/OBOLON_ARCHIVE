"use strict";
// Shared language preference; switching languages never rebuilds a playing video.
const tubeText = {
  en: {
    language: "Language", back: "← Obolon Archive", posts: "Posts",
    backPosts: "← All posts", unknown: "Unknown", uploader: "Uploader",
    date: "Upload date", views: "Views", description: "Description",
    video: "Video", image: "Image", missing: "Post not found",
    mediaError: "Media could not be loaded.", footer: "obolTUBE · A fictional media-sharing platform."
  },
  uk: {
    language: "Мова", back: "← Архів Оболоні", posts: "Дописи",
    backPosts: "← Усі дописи", unknown: "Невідомо", uploader: "Автор",
    date: "Дата завантаження", views: "Перегляди", description: "Опис",
    video: "Відео", image: "Зображення", missing: "Допис не знайдено",
    mediaError: "Не вдалося завантажити медіафайл.", footer: "obolTUBE · Вигадана платформа для обміну медіафайлами."
  }
};
const content = document.querySelector("#tube-content");
const postMap = new Map(tubePosts.map(post => [post.id, post]));
let currentLanguage = "en";
let activePost = null;
try {
  if (localStorage.getItem("obolon-language") === "uk") currentLanguage = "uk";
} catch (error) { /* Language switching works without storage. */ }

function t(key) { return tubeText[currentLanguage][key]; }
function postValue(post, field) {
  const value = post[field];
  const localized = typeof value === "object" && value !== null ? value[currentLanguage] : value;
  return localized == null ? t("unknown") : String(localized);
}
function make(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}
function textNode(tag, key, className) {
  const node = make(tag, className);
  node.dataset.text = key;
  node.textContent = t(key);
  return node;
}
function postField(tag, post, field, className) {
  const node = make(tag, className);
  node.dataset.post = post.id;
  node.dataset.field = field;
  node.textContent = postValue(post, field);
  return node;
}
function backLink() {
  const link = textNode("a", "backPosts", "tube-back-posts");
  link.href = "#posts";
  return link;
}
function applyLanguage() {
  document.documentElement.lang = currentLanguage;
  content.setAttribute("aria-label", t("posts"));
  document.title = activePost ? postValue(activePost, "title") + " | obolTUBE" : "obolTUBE";
  for (const node of document.querySelectorAll("[data-text]")) node.textContent = t(node.dataset.text);
  for (const node of document.querySelectorAll("[data-post][data-field]")) {
    const post = postMap.get(node.dataset.post);
    if (post) node.textContent = postValue(post, node.dataset.field);
  }
  for (const node of document.querySelectorAll("[data-media-post]")) {
    const post = postMap.get(node.dataset.mediaPost);
    if (!post) continue;
    if (node.tagName === "IMG") node.alt = post.alt ? postValue(post, "alt") : postValue(post, "title");
    if (node.tagName === "VIDEO") node.setAttribute("aria-label", t("video") + " — " + postValue(post, "title"));
  }
  for (const button of document.querySelectorAll("[data-language]")) {
    button.setAttribute("aria-pressed", String(button.dataset.language === currentLanguage));
  }
}
function setLanguage(language) {
  if (!Object.hasOwn(tubeText, language)) return;
  currentLanguage = language;
  try { localStorage.setItem("obolon-language", language); } catch (error) { /* Optional persistence. */ }
  applyLanguage();
}
function mediaNode(post, preview = false) {
  if (post.type === "video" && !(preview && post.thumbnail)) {
    const video = make("video", preview ? "tube-thumbnail-video" : "tube-video");
    video.src = post.src;
    video.playsInline = true;
    video.preload = preview ? "auto" : "metadata";
    if (post.thumbnail) video.poster = post.thumbnail;
    if (preview) {
      // A paused video displays its first decoded frame, without playback.
      video.muted = true;
      video.defaultMuted = true;
      video.tabIndex = -1;
      video.setAttribute("aria-hidden", "true");
    } else {
      video.controls = true;
      video.dataset.mediaPost = post.id;
    }
    return video;
  }
  const image = make("img", preview ? "tube-thumbnail-image" : "tube-image");
  image.src = preview && post.thumbnail ? post.thumbnail : post.src;
  image.decoding = "async";
  if (preview) {
    image.alt = ""; // The adjacent post title identifies the link.
    image.loading = "lazy";
  } else {
    image.dataset.mediaPost = post.id;
  }
  return image;
}
function addErrorMessage(media, parent) {
  media.addEventListener("error", () => {
    if (parent.querySelector(".tube-media-error")) return;
    parent.append(textNode("p", "mediaError", "tube-media-error"));
  });
}
function renderFeed() {
  activePost = null;
  content.replaceChildren(textNode("h1", "posts"));
  const feed = make("div", "tube-feed");
  for (const post of tubePosts) {
    const article = make("article", "tube-post");
    const link = make("a", "tube-post-link");
    link.href = "#post/" + encodeURIComponent(post.id);
    const preview = make("div", "tube-preview");
    const media = mediaNode(post, true);
    addErrorMessage(media, preview);
    preview.append(media);
    if (post.type === "video") {
      const play = make("span", "tube-play");
      play.textContent = "▶";
      play.setAttribute("aria-hidden", "true");
      preview.append(play);
    }
    const info = make("div", "tube-post-info");
    info.append(textNode("span", post.type, "tube-type"), postField("h2", post, "title"),
      postField("p", post, "uploader", "tube-uploader"));
    link.append(preview, info);
    article.append(link);
    feed.append(article);
  }
  content.append(feed);
}
function renderPost(post) {
  activePost = post;
  const article = make("article", "tube-record");
  const viewer = make("div", "tube-viewer");
  const media = mediaNode(post);
  addErrorMessage(media, viewer);
  viewer.append(media);
  const info = make("div", "tube-info");
  info.append(textNode("span", post.type, "tube-type"), postField("h1", post, "title"));
  const metadata = make("dl", "tube-metadata");
  for (const field of ["uploader", "date", "views", "description"]) {
    const row = make("div");
    row.append(textNode("dt", field), postField("dd", post, field));
    metadata.append(row);
  }
  info.append(metadata);
  article.append(viewer, info);
  content.replaceChildren(backLink(), article);
}
function renderRoute(moveFocus = false) {
  // Stop playback and detach its source when leaving a video post.
  for (const video of content.querySelectorAll("video")) {
    video.pause();
    video.removeAttribute("src");
    video.load();
  }
  const hash = window.location.hash;
  if (!hash || hash === "#posts" || hash === "#") renderFeed();
  else {
    let id = "";
    try { if (hash.startsWith("#post/")) id = decodeURIComponent(hash.slice(6)); }
    catch (error) { /* Invalid routes show the not-found state. */ }
    const post = postMap.get(id);
    if (post) renderPost(post);
    else {
      activePost = null;
      content.replaceChildren(backLink(), textNode("h1", "missing"));
    }
  }
  applyLanguage();
  if (moveFocus) {
    const heading = content.querySelector("h1");
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }
}
for (const button of document.querySelectorAll("[data-language]")) {
  button.addEventListener("click", () => setLanguage(button.dataset.language));
}
window.addEventListener("hashchange", () => renderRoute(true));
renderRoute();
